#ifndef NEXUS_DOCUMENTATION_FREEZE_MANAGER_HPP
#define NEXUS_DOCUMENTATION_FREEZE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::launch {

// ── DocumentationFreezeManager ────────────────────────────────────────────────

enum class DocFreezeStatus { draft, inReview, frozen };

struct FrozenDocument {
    std::string     docId;
    std::string     title;
    std::string     category;   // "user-guide", "dev-guide", "api-ref", …
    std::string     version;
    DocFreezeStatus status{DocFreezeStatus::draft};
    std::string     locale;
    int             pageCount{0};
    bool            reviewed{false};
};

class DocumentationFreezeManager {
public:
    static DocumentationFreezeManager& instance();

    FrozenDocument registerDocument(const std::string& title,
                                     const std::string& category,
                                     const std::string& version,
                                     const std::string& locale,
                                     int pageCount);

    bool markReviewed(const std::string& docId);
    bool freezeDocument(const std::string& docId);
    bool freezeAll();

    size_t frozenCount()   const;
    size_t reviewedCount() const;

    const std::vector<FrozenDocument>& allDocuments() const;

private:
    DocumentationFreezeManager() = default;
    std::vector<FrozenDocument> _docs;
};

// ── ChangelogManager ──────────────────────────────────────────────────────────

enum class ChangeCategory {
    feature, bugFix, performance, security,
    breaking, deprecation, knownLimitation,
};

struct ChangeEntry {
    std::string    entryId;
    ChangeCategory category;
    std::string    title;
    std::string    description;
    std::string    milestone;   // "M192", "M193", …
    std::string    component;
};

class ChangelogManager {
public:
    static ChangelogManager& instance();

    ChangeEntry addEntry(ChangeCategory category,
                          const std::string& title,
                          const std::string& description,
                          const std::string& milestone,
                          const std::string& component);

    std::vector<ChangeEntry> byCategory(ChangeCategory cat) const;
    size_t breakingChangeCount()   const;
    size_t securityFixCount()      const;
    size_t performanceEntryCount() const;

    const std::vector<ChangeEntry>& allEntries() const;

private:
    ChangelogManager() = default;
    std::vector<ChangeEntry> _entries;
};

} // namespace nexus::launch
#endif // NEXUS_DOCUMENTATION_FREEZE_MANAGER_HPP
