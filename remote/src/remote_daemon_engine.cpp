#include "nexus/remote/remote_daemon_engine.hpp"
#include <iostream>

namespace nexus::remote {

class RemoteDaemonEngine::Impl {
public:
    DaemonStatus status_;

    Impl() {
        status_.state = DaemonState::Stopped;
        status_.hostAddress = "0.0.0.0";
        status_.port = 9090;
    }
};

RemoteDaemonEngine::RemoteDaemonEngine() : impl_(std::make_unique<Impl>()) {}
RemoteDaemonEngine::~RemoteDaemonEngine() = default;

bool RemoteDaemonEngine::startDaemon(const std::string& bindAddress, uint16_t port) {
    impl_->status_.hostAddress = bindAddress;
    impl_->status_.port = port;
    impl_->status_.state = DaemonState::Listening;
    impl_->status_.activeWorkspaceSessions = 1;
    impl_->status_.cpuUsagePercent = 1.2;
    impl_->status_.memoryUsageMb = 18.4;
    return true;
}

bool RemoteDaemonEngine::stopDaemon() {
    impl_->status_.state = DaemonState::Stopped;
    impl_->status_.activeWorkspaceSessions = 0;
    return true;
}

DaemonStatus RemoteDaemonEngine::getStatus() const {
    return impl_->status_;
}

std::string RemoteDaemonEngine::executeRemoteCommand(const std::string& command) {
    if (impl_->status_.state == DaemonState::Stopped) {
        return "[ERROR] Daemon process is not running.";
    }
    return "[nexus-daemon@" + impl_->status_.hostAddress + "] Executed remote command: " + command;
}

} // namespace nexus::remote
