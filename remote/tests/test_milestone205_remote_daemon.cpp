#include "nexus/remote/remote_daemon_engine.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::remote;

int main() {
    std::cout << "=== Nexus IDE Milestone 205: Remote C++ Daemon Engine Test ===" << std::endl;

    RemoteDaemonEngine daemon;

    std::cout << "[1/3] Starting Headless C++ nexus-daemon Server..." << std::endl;
    bool started = daemon.startDaemon("127.0.0.1", 9090);
    assert(started);

    auto status = daemon.getStatus();
    assert(status.state == DaemonState::Listening);
    std::cout << " -> Daemon Status : ONLINE ✅ (Host: " << status.hostAddress << ":" << status.port << ")" << std::endl;

    std::cout << "\n[2/3] Executing Remote Workspace Command over gRPC Daemon Channel..." << std::endl;
    std::string result = daemon.executeRemoteCommand("cargo check --workspace");
    std::cout << " -> Output: " << result << std::endl;
    assert(!result.empty());

    std::cout << "\n[3/3] Stopping Headless Daemon Process..." << std::endl;
    bool stopped = daemon.stopDaemon();
    assert(stopped);
    assert(daemon.getStatus().state == DaemonState::Stopped);
    std::cout << " -> Daemon Status : SHUTDOWN CLEAN ✅" << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 205: REMOTE DAEMON ENGINE PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
