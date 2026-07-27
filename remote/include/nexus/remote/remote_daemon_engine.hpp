#ifndef NEXUS_REMOTE_DAEMON_ENGINE_HPP
#define NEXUS_REMOTE_DAEMON_ENGINE_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::remote {

enum class DaemonState {
    Stopped,
    Listening,
    ClientConnected,
    ActiveExecution
};

struct DaemonStatus {
    DaemonState state{DaemonState::Stopped};
    std::string hostAddress;
    uint16_t port{9090};
    size_t activeWorkspaceSessions{0};
    double cpuUsagePercent{0.0};
    double memoryUsageMb{0.0};
};

class RemoteDaemonEngine {
public:
    RemoteDaemonEngine();
    ~RemoteDaemonEngine();

    bool startDaemon(const std::string& bindAddress = "0.0.0.0", uint16_t port = 9090);
    bool stopDaemon();

    DaemonStatus getStatus() const;
    std::string executeRemoteCommand(const std::string& command);

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::remote

#endif // NEXUS_REMOTE_DAEMON_ENGINE_HPP
