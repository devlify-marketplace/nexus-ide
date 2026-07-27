#include "nexus/ecosystem/community_certification.hpp"
#include <algorithm>

namespace nexus::ecosystem {

// ── CommunityManager ──────────────────────────────────────────────────────────

CommunityManager& CommunityManager::instance() {
    static CommunityManager inst;
    return inst;
}

DeveloperProfile CommunityManager::registerDeveloper(
    const std::string& username, DeveloperRole role,
    const std::string& bio, bool verified) {

    DeveloperProfile p;
    p.profileId  = "dev-" + std::to_string(
        std::hash<std::string>{}(username) & 0xFFFFFF);
    p.username   = username;
    p.role       = role;
    p.bio        = bio;
    p.verified   = verified;
    p.reputation = 0;
    _developers.push_back(p);
    return _developers.back();
}

ForumPost CommunityManager::createPost(
    const std::string& authorId, const std::string& title,
    const std::string& body, const std::string& category) {

    ForumPost fp;
    fp.postId   = "post-" + std::to_string(_posts.size() + 1);
    fp.authorId = authorId;
    fp.title    = title;
    fp.body     = body;
    fp.category = category;
    fp.upvotes  = 0;
    fp.answered = false;
    _posts.push_back(fp);
    return _posts.back();
}

bool CommunityManager::upvotePost(const std::string& postId) {
    for (auto& p : _posts) {
        if (p.postId == postId) { p.upvotes++; return true; }
    }
    return false;
}

bool CommunityManager::markAnswered(const std::string& postId) {
    for (auto& p : _posts) {
        if (p.postId == postId && !p.answered) { p.answered = true; return true; }
    }
    return false;
}

CommunityEvent CommunityManager::createEvent(
    const std::string& name, const std::string& date,
    const std::string& type) {

    CommunityEvent e;
    e.eventId   = "evt-" + std::to_string(_events.size() + 1);
    e.name      = name;
    e.date      = date;
    e.type      = type;
    e.attendees = 0;
    _events.push_back(e);
    return _events.back();
}

bool CommunityManager::incrementReputation(const std::string& profileId, int delta) {
    for (auto& d : _developers) {
        if (d.profileId == profileId) { d.reputation += delta; return true; }
    }
    return false;
}

const DeveloperProfile* CommunityManager::findDeveloper(const std::string& id) const {
    for (const auto& d : _developers) if (d.profileId == id) return &d;
    return nullptr;
}

std::vector<ForumPost> CommunityManager::postsByCategory(const std::string& cat) const {
    std::vector<ForumPost> r;
    for (const auto& p : _posts) if (p.category == cat) r.push_back(p);
    return r;
}

const std::vector<DeveloperProfile>& CommunityManager::allDevelopers() const { return _developers; }
const std::vector<ForumPost>&        CommunityManager::allPosts()      const { return _posts; }
const std::vector<CommunityEvent>&   CommunityManager::allEvents()     const { return _events; }

// ── CertificationManager ──────────────────────────────────────────────────────

CertificationManager& CertificationManager::instance() {
    static CertificationManager inst;
    return inst;
}

ExamAttempt CertificationManager::startExam(
    const std::string& learnerId, CertLevel level, int passingScore) {

    ExamAttempt a;
    a.attemptId    = "exam-" + std::to_string(_attempts.size() + 1);
    a.learnerId    = learnerId;
    a.level        = level;
    a.status       = ExamStatus::inProgress;
    a.score        = 0;
    a.passingScore = passingScore;
    _attempts.push_back(a);
    return _attempts.back();
}

bool CertificationManager::submitExam(const std::string& attemptId, int score) {
    for (auto& a : _attempts) {
        if (a.attemptId == attemptId && a.status == ExamStatus::inProgress) {
            a.score  = score;
            a.status = (score >= a.passingScore) ? ExamStatus::passed : ExamStatus::failed;
            return true;
        }
    }
    return false;
}

Certificate CertificationManager::issueCertificate(
    const std::string& learnerId, CertLevel level,
    const std::string& issuedDate) {

    Certificate c;
    c.certId         = "cert-" + std::to_string(_certificates.size() + 1);
    c.learnerId      = learnerId;
    c.level          = level;
    c.issuedDate     = issuedDate;
    c.credentialCode = "NEXUS-" +
        std::to_string(std::hash<std::string>{}(learnerId + issuedDate) & 0xFFFF);
    c.valid          = true;
    _certificates.push_back(c);
    return _certificates.back();
}

const ExamAttempt* CertificationManager::findAttempt(const std::string& id) const {
    for (const auto& a : _attempts) if (a.attemptId == id) return &a;
    return nullptr;
}

const Certificate* CertificationManager::findCertificate(const std::string& id) const {
    for (const auto& c : _certificates) if (c.certId == id) return &c;
    return nullptr;
}

std::vector<Certificate> CertificationManager::certificatesFor(
    const std::string& learnerId) const {
    std::vector<Certificate> r;
    for (const auto& c : _certificates) if (c.learnerId == learnerId) r.push_back(c);
    return r;
}

size_t CertificationManager::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _attempts.begin(), _attempts.end(),
        [](const ExamAttempt& a) { return a.status == ExamStatus::passed; }));
}

const std::vector<ExamAttempt>&  CertificationManager::allAttempts()     const { return _attempts; }
const std::vector<Certificate>&  CertificationManager::allCertificates() const { return _certificates; }

} // namespace nexus::ecosystem
