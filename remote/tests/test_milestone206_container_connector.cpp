#include "nexus/remote/container_connector.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::remote;

int main() {
    std::cout << "=== Nexus IDE Milestone 206: SSH / Docker / Kubernetes Container Connector Test ===" << std::endl;

    ContainerConnector connector;

    ContainerConfig cfg;
    cfg.targetType = ConnectionTarget::DockerContainer;
    cfg.targetIdentifier = "nexus-dev-container-01";
    cfg.user = "developer";
    cfg.remoteWorkspacePath = "/app/src";

    std::cout << "[1/2] Establishing encrypted remote container connection..." << std::endl;
    auto res = connector.connectTarget(cfg);
    assert(res.connected);
    std::cout << " -> Connection ID   : " << res.connectionId << std::endl;
    std::cout << " -> Remote Daemon   : " << res.remoteDaemonVersion << std::endl;
    std::cout << " -> Round Trip Time : " << res.roundTripTimeMs << " ms" << std::endl;
    std::cout << " -> Status Message  : " << res.statusMessage << std::endl;

    std::cout << "\n[2/2] Verifying active remote container session pool..." << std::endl;
    auto list = connector.listActiveConnections();
    assert(list.size() == 1);
    std::cout << " -> Active Remote Sessions : " << list.size() << std::endl;

    bool disconnected = connector.disconnectTarget(res.connectionId);
    assert(disconnected);
    assert(connector.listActiveConnections().empty());
    std::cout << " -> Session Disconnect     : CLEAN ✅" << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 206: CONTAINER CONNECTOR PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
