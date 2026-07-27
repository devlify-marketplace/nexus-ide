#ifndef NEXUS_ECOSYSTEM_SEARCH_SUPPORT_HPP
#define NEXUS_ECOSYSTEM_SEARCH_SUPPORT_HPP

#include <string>
#include <vector>

namespace nexus::ecosystem {

// ── EcosystemSearchEngine ─────────────────────────────────────────────────────

enum class SearchScope {
    documentation, api, tutorials, examples, community, all,
};

struct EcosystemSearchResult {
    std::string itemId;
    std::string title;
    SearchScope scope;
    double      relevanceScore{0.0};  // 0.0–1.0
    std::string snippet;
};

struct EcosystemSearchResponse {
    std::string              query;
    std::vector<EcosystemSearchResult> results;
    size_t                   totalFound{0};
    double                   searchTimeMs{0.0};
};

class EcosystemSearchEngine {
public:
    static EcosystemSearchEngine& instance();

    void indexItem(const std::string& itemId,
                    const std::string& title,
                    const std::string& body,
                    SearchScope scope,
                    const std::vector<std::string>& tags = {});

    EcosystemSearchResponse search(const std::string& query,
                                    SearchScope scope = SearchScope::all,
                                    size_t maxResults = 20) const;

    size_t indexedItemCount() const;

private:
    EcosystemSearchEngine() = default;

    struct IndexEntry {
        std::string   itemId;
        std::string   title;
        std::string   body;
        SearchScope   scope;
        std::vector<std::string> tags;
    };
    std::vector<IndexEntry> _index;

    static double computeRelevance(const IndexEntry& e, const std::string& query);
};

// ── SupportCenter ─────────────────────────────────────────────────────────────

enum class TicketStatus   { open, inProgress, resolved, closed };
enum class TicketPriority { low, medium, high, critical };

struct KnowledgeBaseArticle {
    std::string articleId;
    std::string title;
    std::string content;
    std::string category;
    long long   viewCount{0};
    double      helpfulRating{0.0};  // 0.0–5.0
};

struct SupportTicket {
    std::string     ticketId;
    std::string     userId;
    std::string     subject;
    std::string     description;
    TicketStatus    status{TicketStatus::open};
    TicketPriority  priority{TicketPriority::medium};
    std::string     assignedTo;
    std::string     resolution;
};

class SupportCenter {
public:
    static SupportCenter& instance();

    KnowledgeBaseArticle publishArticle(const std::string& title,
                                         const std::string& content,
                                         const std::string& category);

    SupportTicket openTicket(const std::string& userId,
                              const std::string& subject,
                              const std::string& description,
                              TicketPriority priority = TicketPriority::medium);

    bool assignTicket(const std::string& ticketId, const std::string& agentId);
    bool resolveTicket(const std::string& ticketId, const std::string& resolution);
    bool closeTicket(const std::string& ticketId);
    void recordArticleView(const std::string& articleId);
    bool rateArticle(const std::string& articleId, double rating);

    const KnowledgeBaseArticle* findArticle(const std::string& articleId) const;
    const SupportTicket*        findTicket(const std::string& ticketId)   const;

    std::vector<KnowledgeBaseArticle> articlesByCategory(const std::string& cat) const;
    std::vector<SupportTicket>        ticketsByStatus(TicketStatus status)       const;
    size_t resolvedCount() const;

    const std::vector<KnowledgeBaseArticle>& allArticles() const;
    const std::vector<SupportTicket>&        allTickets()  const;

private:
    SupportCenter() = default;
    std::vector<KnowledgeBaseArticle> _articles;
    std::vector<SupportTicket>        _tickets;
};

} // namespace nexus::ecosystem
#endif // NEXUS_ECOSYSTEM_SEARCH_SUPPORT_HPP
