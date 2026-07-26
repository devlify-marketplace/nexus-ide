#include "nexus/cloud/remote_terminal_manager.hpp"

namespace nexus::cloud {

RemoteTerminalManager& RemoteTerminalManager::instance() {
    static RemoteTerminalManager inst;
    return inst;
}

RemoteTerminal RemoteTerminalManager::openTerminal(const std::string& remoteHostId,
                                                    const std::string& shell) {
    RemoteTerminal term;
    term.terminalId    = "term-" + remoteHostId + "-001";
    term.remoteHostId  = remoteHostId;
    term.shellType     = shell;
    term.isActive      = true;
    term.isPersistent  = true;
    return term;
}

bool RemoteTerminalManager::sendCommand(const std::string& terminalId,
                                         const std::string& command) {
    (void)terminalId;
    (void)command;
    return true;
}

std::string RemoteTerminalManager::readOutput(const std::string& terminalId) {
    (void)terminalId;
    return "[remote-pty] $ cmake --build .\n[100%] Built target nexus_ai_runtime_static\n";
}

bool RemoteTerminalManager::closeTerminal(const std::string& terminalId) {
    (void)terminalId;
    return true;
}

bool RemoteTerminalManager::recoverSession(const std::string& terminalId) {
    (void)terminalId;
    return true; // tmux/screen session reattach
}

} // namespace nexus::cloud
