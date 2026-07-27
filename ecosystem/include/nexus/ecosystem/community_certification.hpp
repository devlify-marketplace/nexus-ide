#ifndef NEXUS_COMMUNITY_PORTAL_HPP
#define NEXUS_COMMUNITY_PORTAL_HPP

#include <string>
#include <vector>

namespace nexus::ecosystem {

// ── CommunityManager ──────────────────────────────────────────────────────────

enum class DeveloperRole { student, developer, pluginAuthor, aiDeveloper, enterpriseAdmin };

struct DeveloperProfile {
    std::string   profileId;
    std::string   username;
    DeveloperRole role;
    std::string   bio;
    std::vector<std::string> extensions;   // published extension IDs
    int           reputation{0};
    bool          verified{false};
};

struct ForumPost {
    std::string postId;
    std::string authorId;
    std::string title;
    std::string body;
    std::string category;   // "general", "plugins", "ai", "enterprise"
    int         upvotes{0};
    bool        answered{false};
};

struct CommunityEvent {
    std::string eventId;
    std::string name;
    std::string date;
    std::string type;       // "webinar", "hackathon", "workshop", "release"
    int         attendees{0};
};

class CommunityManager {
public:
    static CommunityManager& instance();

    DeveloperProfile registerDeveloper(const std::string& username,
                                        DeveloperRole role,
                                        const std::string& bio,
                                        bool verified = false);

    ForumPost createPost(const std::string& authorId,
                          const std::string& title,
                          const std::string& body,
                          const std::string& category);

    bool upvotePost(const std::string& postId);
    bool markAnswered(const std::string& postId);

    CommunityEvent createEvent(const std::string& name,
                                const std::string& date,
                                const std::string& type);

    bool incrementReputation(const std::string& profileId, int delta);

    const DeveloperProfile* findDeveloper(const std::string& profileId) const;
    std::vector<ForumPost> postsByCategory(const std::string& cat) const;
    const std::vector<DeveloperProfile>& allDevelopers() const;
    const std::vector<ForumPost>&        allPosts()      const;
    const std::vector<CommunityEvent>&   allEvents()     const;

private:
    CommunityManager() = default;
    std::vector<DeveloperProfile> _developers;
    std::vector<ForumPost>        _posts;
    std::vector<CommunityEvent>   _events;
};

// ── CertificationManager ──────────────────────────────────────────────────────

enum class CertLevel  { beginner, professional, enterprise, pluginDev, aiDeveloper };
enum class ExamStatus { notStarted, inProgress, passed, failed };

struct Certificate {
    std::string certId;
    std::string learnerId;
    CertLevel   level;
    std::string issuedDate;
    std::string credentialCode;
    bool        valid{true};
};

struct ExamAttempt {
    std::string attemptId;
    std::string learnerId;
    CertLevel   level;
    ExamStatus  status{ExamStatus::notStarted};
    int         score{0};         // 0–100
    int         passingScore{75};
};

class CertificationManager {
public:
    static CertificationManager& instance();

    ExamAttempt startExam(const std::string& learnerId, CertLevel level,
                           int passingScore = 75);

    bool submitExam(const std::string& attemptId, int score);

    Certificate issueCertificate(const std::string& learnerId,
                                   CertLevel level,
                                   const std::string& issuedDate);

    const ExamAttempt*   findAttempt(const std::string& attemptId) const;
    const Certificate*   findCertificate(const std::string& certId) const;
    std::vector<Certificate> certificatesFor(const std::string& learnerId) const;
    size_t passedCount() const;

    const std::vector<ExamAttempt>&  allAttempts()     const;
    const std::vector<Certificate>&  allCertificates() const;

private:
    CertificationManager() = default;
    std::vector<ExamAttempt>  _attempts;
    std::vector<Certificate>  _certificates;
};

} // namespace nexus::ecosystem
#endif // NEXUS_COMMUNITY_PORTAL_HPP
