#ifndef NEXUS_DEV_TOOLS_HPP
#define NEXUS_DEV_TOOLS_HPP

#include <string>
#include <vector>

namespace nexus::dev {

class LSPClient {
public:
    void startServer(const std::string& languageId, const std::string& serverPath);
    std::string requestHover(const std::string& file, int line, int character);
    [[nodiscard]] bool isConnected() const { return m_connected; }
private:
    bool m_connected{false};
};

class DebuggerAdapter {
public:
    void attach(int processId);
    void addBreakpoint(const std::string& file, int line);
    [[nodiscard]] bool isAttached() const { return m_attached; }
private:
    bool m_attached{false};
    std::vector<std::string> m_breakpoints;
};

class GitEngine {
public:
    void openRepository(const std::string& repoPath);
    std::vector<std::string> getChangedFiles();
    bool commit(const std::string& message);
private:
    std::string m_repoPath;
};

class TaskRunner {
public:
    int runTask(const std::string& taskName, const std::string& command);
};

} // namespace nexus::dev

#endif // NEXUS_DEV_TOOLS_HPP
