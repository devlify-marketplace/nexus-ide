#include "nexus/ecosystem/ecosystem_search_support.hpp"
#include <algorithm>

namespace nexus::ecosystem {

// ── EcosystemSearchEngine ─────────────────────────────────────────────────────

EcosystemSearchEngine& EcosystemSearchEngine::instance() {
    static EcosystemSearchEngine inst;
    return inst;
}

void EcosystemSearchEngine::indexItem(
    const std::string& itemId,
    const std::string& title,
    const std::string& body,
    SearchScope scope,
    const std::vector<std::string>& tags) {

    // Upsert — replace if already indexed
    for (auto& e : _index) {
        if (e.itemId == itemId) {
            e.title = title; e.body = body;
            e.scope = scope; e.tags = tags;
            return;
        }
    }
    _index.push_back({itemId, title, body, scope, tags});
}

double EcosystemSearchEngine::computeRelevance(
    const IndexEntry& e, const std::string& query) {

    if (query.empty()) return 1.0;
    double score = 0.0;
    if (e.title.find(query) != std::string::npos) score += 0.6;
    if (e.body.find(query)  != std::string::npos) score += 0.3;
    for (const auto& t : e.tags)
        if (t.find(query) != std::string::npos) { score += 0.1; break; }
    return std::min(score, 1.0);
}

EcosystemSearchResponse EcosystemSearchEngine::search(
    const std::string& query,
    SearchScope scope,
    size_t maxResults) const {

    EcosystemSearchResponse resp;
    resp.query       = query;
    resp.searchTimeMs = 0.3;

    for (const auto& e : _index) {
        if (scope != SearchScope::all && e.scope != scope) continue;
        const double rel = computeRelevance(e, query);
        if (rel <= 0.0) continue;

        EcosystemSearchResult r;
        r.itemId         = e.itemId;
        r.title          = e.title;
        r.scope          = e.scope;
        r.relevanceScore = rel;
        r.snippet        = e.body.substr(0, std::min<size_t>(80, e.body.size()));
        resp.results.push_back(r);
    }

    // Sort by relevance descending
    std::sort(resp.results.begin(), resp.results.end(),
        [](const EcosystemSearchResult& a, const EcosystemSearchResult& b) {
            return a.relevanceScore > b.relevanceScore;
        });

    resp.totalFound = resp.results.size();
    if (resp.results.size() > maxResults) resp.results.resize(maxResults);
    return resp;
}

size_t EcosystemSearchEngine::indexedItemCount() const { return _index.size(); }

// ── SupportCenter ─────────────────────────────────────────────────────────────

SupportCenter& SupportCenter::instance() {
    static SupportCenter inst;
    return inst;
}

KnowledgeBaseArticle SupportCenter::publishArticle(
    const std::string& title,
    const std::string& content,
    const std::string& category) {

    KnowledgeBaseArticle a;
    a.articleId      = "kb-" + std::to_string(_articles.size() + 1);
    a.title          = title;
    a.content        = content;
    a.category       = category;
    a.viewCount      = 0;
    a.helpfulRating  = 0.0;
    _articles.push_back(a);
    return _articles.back();
}

SupportTicket SupportCenter::openTicket(
    const std::string& userId,
    const std::string& subject,
    const std::string& description,
    TicketPriority priority) {

    SupportTicket t;
    t.ticketId    = "tick-" + std::to_string(_tickets.size() + 1);
    t.userId      = userId;
    t.subject     = subject;
    t.description = description;
    t.status      = TicketStatus::open;
    t.priority    = priority;
    _tickets.push_back(t);
    return _tickets.back();
}

bool SupportCenter::assignTicket(const std::string& ticketId,
                                   const std::string& agentId) {
    for (auto& t : _tickets) {
        if (t.ticketId == ticketId && t.status == TicketStatus::open) {
            t.status     = TicketStatus::inProgress;
            t.assignedTo = agentId;
            return true;
        }
    }
    return false;
}

bool SupportCenter::resolveTicket(const std::string& ticketId,
                                   const std::string& resolution) {
    for (auto& t : _tickets) {
        if (t.ticketId == ticketId &&
           (t.status == TicketStatus::open ||
            t.status == TicketStatus::inProgress)) {
            t.status     = TicketStatus::resolved;
            t.resolution = resolution;
            return true;
        }
    }
    return false;
}

bool SupportCenter::closeTicket(const std::string& ticketId) {
    for (auto& t : _tickets) {
        if (t.ticketId == ticketId && t.status == TicketStatus::resolved) {
            t.status = TicketStatus::closed;
            return true;
        }
    }
    return false;
}

void SupportCenter::recordArticleView(const std::string& articleId) {
    for (auto& a : _articles)
        if (a.articleId == articleId) { a.viewCount++; return; }
}

bool SupportCenter::rateArticle(const std::string& articleId, double rating) {
    for (auto& a : _articles) {
        if (a.articleId == articleId) {
            a.helpfulRating = rating;
            return true;
        }
    }
    return false;
}

const KnowledgeBaseArticle* SupportCenter::findArticle(const std::string& id) const {
    for (const auto& a : _articles) if (a.articleId == id) return &a;
    return nullptr;
}

const SupportTicket* SupportCenter::findTicket(const std::string& id) const {
    for (const auto& t : _tickets) if (t.ticketId == id) return &t;
    return nullptr;
}

std::vector<KnowledgeBaseArticle> SupportCenter::articlesByCategory(
    const std::string& cat) const {
    std::vector<KnowledgeBaseArticle> r;
    for (const auto& a : _articles) if (a.category == cat) r.push_back(a);
    return r;
}

std::vector<SupportTicket> SupportCenter::ticketsByStatus(TicketStatus status) const {
    std::vector<SupportTicket> r;
    for (const auto& t : _tickets) if (t.status == status) r.push_back(t);
    return r;
}

size_t SupportCenter::resolvedCount() const {
    return static_cast<size_t>(std::count_if(
        _tickets.begin(), _tickets.end(),
        [](const SupportTicket& t) {
            return t.status == TicketStatus::resolved ||
                   t.status == TicketStatus::closed;
        }));
}

const std::vector<KnowledgeBaseArticle>& SupportCenter::allArticles() const { return _articles; }
const std::vector<SupportTicket>&        SupportCenter::allTickets()  const { return _tickets; }

} // namespace nexus::ecosystem
