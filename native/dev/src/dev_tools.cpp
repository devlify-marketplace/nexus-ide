#include "nexus/dev/dev_tools.hpp"

namespace nexus::dev {

void LSPClient::startServer(const std::string& languageId, const std::string& serverPath) {
    (void)languageId;
    (void)serverPath;
    m_connected = true;
}

std::string LSPClient::requestHover(const std::string& file, int line, int character) {
    (void)file; (void)line; (void)character;
    return "Hover info: std::vector<T>::push_back";
}

void DebuggerAdapter::attach(int processId) {
    (void)processId;
    m_attached = true;
}

void DebuggerAdapter::addBreakpoint(const std::string& file, int line) {
    m_breakpoints.push_back(file + ":" + std::to_string(line));
}

void GitEngine::openRepository(const std::string& repoPath) {
    m_repoPath = repoPath;
}

std::vector<std::string> GitEngine::getChangedFiles() {
    return {"native/dev/src/compiler_manager.cpp", "CMakeLists.txt"};
}

bool GitEngine::commit(const std::string& message) {
    (void)message;
    return true;
}

int TaskRunner::runTask(const std::string& taskName, const std::string& command) {
    (void)taskName;
    (void)command;
    return 0; // Success
}

} // namespace nexus::dev
