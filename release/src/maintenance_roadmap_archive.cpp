#include "nexus/release/maintenance_roadmap_archive.hpp"

namespace nexus::release::v1 {

// ── MaintenanceManager ────────────────────────────────────────────────────────

MaintenanceManager& MaintenanceManager::instance() {
    static MaintenanceManager inst;
    return inst;
}

MaintenanceWorkflow MaintenanceManager::addWorkflow(const std::string& name, const std::string& sla) {
    MaintenanceWorkflow wf{name, sla, true};
    _workflows.push_back(wf);
    return wf;
}

size_t MaintenanceManager::workflowCount() const {
    return _workflows.size();
}

const std::vector<MaintenanceWorkflow>& MaintenanceManager::allWorkflows() const {
    return _workflows;
}

// ── ContributorManager ────────────────────────────────────────────────────────

ContributorManager& ContributorManager::instance() {
    static ContributorManager inst;
    return inst;
}

ContributionGuide ContributorManager::addGuide(const std::string& title, const std::string& target) {
    ContributionGuide g{title, target, true};
    _guides.push_back(g);
    return g;
}

size_t ContributorManager::guideCount() const {
    return _guides.size();
}

const std::vector<ContributionGuide>& ContributorManager::allGuides() const {
    return _guides;
}

// ── RoadmapManager ────────────────────────────────────────────────────────────

RoadmapManager& RoadmapManager::instance() {
    static RoadmapManager inst;
    return inst;
}

RoadmapMilestone RoadmapManager::addMilestone(const std::string& version, const std::string& theme, const std::string& timeline) {
    RoadmapMilestone rm{version, theme, timeline, true};
    _milestones.push_back(rm);
    return rm;
}

size_t RoadmapManager::milestoneCount() const {
    return _milestones.size();
}

const std::vector<RoadmapMilestone>& RoadmapManager::allMilestones() const {
    return _milestones;
}

// ── ArchiveManager ────────────────────────────────────────────────────────────

ArchiveManager& ArchiveManager::instance() {
    static ArchiveManager inst;
    return inst;
}

ArchiveRecord ArchiveManager::addArchive(const std::string& category, const std::string& path, size_t count) {
    ArchiveRecord ar{category, path, count, true};
    _archives.push_back(ar);
    return ar;
}

size_t ArchiveManager::archiveCount() const {
    return _archives.size();
}

const std::vector<ArchiveRecord>& ArchiveManager::allArchives() const {
    return _archives;
}

} // namespace nexus::release::v1
