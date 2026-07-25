#ifndef NEXUS_GIT_PLATFORM_HPP
#define NEXUS_GIT_PLATFORM_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::git {

struct CommitInfo {
    std::string hash;
    std::string author;
    std::string message;
    std::string timestamp;
};

class GitRepositoryManager {
public:
    static GitRepositoryManager& instance();
    bool openRepository(const std::string& repoPath);
    [[nodiscard]] std::string getCurrentBranch() const { return m_activeBranch; }
    void checkoutBranch(const std::string& branchName) { m_activeBranch = branchName; }
private:
    GitRepositoryManager() = default;
    std::string m_activeBranch{"main"};
};

class CommitManager {
public:
    static CommitManager& instance();
    void stageFile(const std::string& filePath);
    bool commitStaged(const std::string& message);
    std::vector<CommitInfo> getHistory() const;
private:
    CommitManager() = default;
    std::vector<std::string> m_stagedFiles;
    std::vector<CommitInfo> m_history;
};

class DiffEngine {
public:
    std::string generateDiff(const std::string& oldText, const std::string& newText);
};

} // namespace nexus::git

namespace nexus::collaboration {

class CollaborationEngine {
public:
    static CollaborationEngine& instance();
    bool connectSession(const std::string& sessionUrl);
    [[nodiscard]] bool isConnected() const { return m_connected; }
private:
    CollaborationEngine() = default;
    bool m_connected{false};
};

} // namespace nexus::collaboration

#endif // NEXUS_GIT_PLATFORM_HPP
