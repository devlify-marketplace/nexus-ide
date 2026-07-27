#ifndef NEXUS_MAINTENANCE_ROADMAP_ARCHIVE_HPP
#define NEXUS_MAINTENANCE_ROADMAP_ARCHIVE_HPP

#include <string>
#include <vector>

namespace nexus::release::v1 {

// ── MaintenanceManager ────────────────────────────────────────────────────────

struct MaintenanceWorkflow {
    std::string processName;  // e.g. "Bug Triage", "Hotfix Procedure", "Emergency Release"
    std::string sla;          // e.g. "24h Critical, 7d Normal"
    bool        documented{true};
};

class MaintenanceManager {
public:
    static MaintenanceManager& instance();

    MaintenanceWorkflow addWorkflow(const std::string& name, const std::string& sla);
    size_t workflowCount() const;
    const std::vector<MaintenanceWorkflow>& allWorkflows() const;

private:
    MaintenanceManager() = default;
    std::vector<MaintenanceWorkflow> _workflows;
};

// ── ContributorManager ────────────────────────────────────────────────────────

struct ContributionGuide {
    std::string title;      // e.g. "Coding Standards", "PR Review Guidelines", "Plugin Dev Guide"
    std::string target;     // "Open-Source Community", "Enterprise Partners"
    bool        published{true};
};

class ContributorManager {
public:
    static ContributorManager& instance();

    ContributionGuide addGuide(const std::string& title, const std::string& target);
    size_t guideCount() const;
    const std::vector<ContributionGuide>& allGuides() const;

private:
    ContributorManager() = default;
    std::vector<ContributionGuide> _guides;
};

// ── RoadmapManager ────────────────────────────────────────────────────────────

struct RoadmapMilestone {
    std::string targetVersion; // e.g. "v1.1", "v2.0", "v3.0"
    std::string theme;         // e.g. "AI Expansion & Cloud Native Features"
    std::string timeline;      // e.g. "Q4 2026", "2027"
    bool        planned{true};
};

class RoadmapManager {
public:
    static RoadmapManager& instance();

    RoadmapMilestone addMilestone(const std::string& version, const std::string& theme, const std::string& timeline);
    size_t milestoneCount() const;
    const std::vector<RoadmapMilestone>& allMilestones() const;

private:
    RoadmapManager() = default;
    std::vector<RoadmapMilestone> _milestones;
};

// ── ArchiveManager ────────────────────────────────────────────────────────────

struct ArchiveRecord {
    std::string category;  // e.g. "Architecture Docs", "Security Certification Reports"
    std::string archivePath;
    size_t      itemCount{0};
    bool        archived{true};
};

class ArchiveManager {
public:
    static ArchiveManager& instance();

    ArchiveRecord addArchive(const std::string& category, const std::string& path, size_t count);
    size_t archiveCount() const;
    const std::vector<ArchiveRecord>& allArchives() const;

private:
    ArchiveManager() = default;
    std::vector<ArchiveRecord> _archives;
};

} // namespace nexus::release::v1
#endif // NEXUS_MAINTENANCE_ROADMAP_ARCHIVE_HPP
