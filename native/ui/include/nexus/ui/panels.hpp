#ifndef NEXUS_PANELS_HPP
#define NEXUS_PANELS_HPP

#include <string>
#include <vector>

namespace nexus::ui {

class ExplorerPanel {
public:
    void setWorkspaceRoot(const std::string& path) { m_rootPath = path; }
    [[nodiscard]] const std::string& getWorkspaceRoot() const { return m_rootPath; }
private:
    std::string m_rootPath;
};

class TerminalPanel {
public:
    void executeCommand(const std::string& cmd) { m_history.push_back(cmd); }
    [[nodiscard]] const std::vector<std::string>& getHistory() const { return m_history; }
private:
    std::vector<std::string> m_history;
};

class DebugPanel {
public:
    void addBreakpoint(const std::string& file, int line) { m_breakpoints.push_back(file + ":" + std::to_string(line)); }
    [[nodiscard]] std::size_t getBreakpointCount() const { return m_breakpoints.size(); }
private:
    std::vector<std::string> m_breakpoints;
};

class GitPanel {
public:
    void stageFile(const std::string& file) { m_staged.push_back(file); }
    [[nodiscard]] std::size_t getStagedCount() const { return m_staged.size(); }
private:
    std::vector<std::string> m_staged;
};

class AIPanel {
public:
    void sendMessage(const std::string& prompt) { m_chatLog.push_back("User: " + prompt); }
    [[nodiscard]] const std::vector<std::string>& getChatLog() const { return m_chatLog; }
private:
    std::vector<std::string> m_chatLog;
};

} // namespace nexus::ui

#endif // NEXUS_PANELS_HPP
