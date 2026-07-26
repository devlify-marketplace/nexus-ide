#ifndef NEXUS_REMOTE_TERMINAL_MANAGER_HPP
#define NEXUS_REMOTE_TERMINAL_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct RemoteTerminal {
    std::string terminalId;
    std::string remoteHostId;
    std::string shellType; // "bash", "zsh", "powershell"
    bool isActive{false};
    bool isPersistent{true};
};

class RemoteTerminalManager {
public:
    static RemoteTerminalManager& instance();

    RemoteTerminal openTerminal(const std::string& remoteHostId,
                                 const std::string& shell = "bash");
    bool sendCommand(const std::string& terminalId, const std::string& command);
    std::string readOutput(const std::string& terminalId);
    bool closeTerminal(const std::string& terminalId);
    bool recoverSession(const std::string& terminalId);

private:
    RemoteTerminalManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_REMOTE_TERMINAL_MANAGER_HPP
