#include "nexus/git/git_platform.hpp"

namespace nexus::git {

GitRepositoryManager& GitRepositoryManager::instance() {
    static GitRepositoryManager inst;
    return inst;
}

bool GitRepositoryManager::openRepository(const std::string& repoPath) {
    (void)repoPath;
    return true;
}

CommitManager& CommitManager::instance() {
    static CommitManager inst;
    return inst;
}

void CommitManager::stageFile(const std::string& filePath) {
    m_stagedFiles.push_back(filePath);
}

bool CommitManager::commitStaged(const std::string& message) {
    if (m_stagedFiles.empty()) return false;
    m_history.push_back(CommitInfo{"a1b2c3d", "Developer", message, "2026-07-25"});
    m_stagedFiles.clear();
    return true;
}

std::vector<CommitInfo> CommitManager::getHistory() const {
    return m_history;
}

std::string DiffEngine::generateDiff(const std::string& oldText, const std::string& newText) {
    return "--- Old\n+++ New\n- " + oldText + "\n+ " + newText;
}

} // namespace nexus::git

namespace nexus::collaboration {

CollaborationEngine& CollaborationEngine::instance() {
    static CollaborationEngine inst;
    return inst;
}

bool CollaborationEngine::connectSession(const std::string& sessionUrl) {
    (void)sessionUrl;
    m_connected = true;
    return true;
}

} // namespace nexus::collaboration
