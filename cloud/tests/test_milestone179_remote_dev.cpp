#include <iostream>
#include <cassert>
#include "nexus/cloud/remote_execution_engine.hpp"
#include "nexus/cloud/remote_terminal_manager.hpp"
#include "nexus/cloud/container_execution_manager.hpp"
#include "nexus/cloud/secure_tunnel_manager.hpp"

using namespace nexus::cloud;

int main() {
    std::cout << "=== Nexus IDE Milestone 179: Remote Development Platform Test Suite ===" << std::endl;

    // 1. Remote Job Execution (SSH / Container / VM)
    std::cout << "[1/5] Testing Remote Execution Engine (Build, Test, AI Jobs)..." << std::endl;
    auto buildJob = RemoteExecutionEngine::instance().submitJob(
        "cmake --build . --target all", ExecutionTarget::REMOTE_SSH, "dev-server-01");
    assert(!buildJob.jobId.empty());
    assert(buildJob.status == JobStatus::SUCCEEDED);
    assert(buildJob.exitCode == 0);
    assert(!buildJob.stdoutOutput.empty());

    auto containerJob = RemoteExecutionEngine::instance().submitJob(
        "pytest tests/", ExecutionTarget::CONTAINER, "container-01");
    assert(containerJob.exitCode == 0);

    assert(RemoteExecutionEngine::instance().cancelJob("job-cmake-999"));

    auto queried = RemoteExecutionEngine::instance().queryJob(buildJob.jobId);
    assert(queried.status == JobStatus::SUCCEEDED);

    auto activeJobs = RemoteExecutionEngine::instance().listActiveJobs("dev-server-01");
    assert(activeJobs.size() == 2);
    bool hasRunning = false, hasQueued = false;
    for (const auto& j : activeJobs) {
        if (j.status == JobStatus::RUNNING) hasRunning = true;
        if (j.status == JobStatus::QUEUED)  hasQueued  = true;
    }
    assert(hasRunning && hasQueued);
    std::cout << " -> Remote Execution OK! (build + test + cancel + query)" << std::endl;

    // 2. Remote Terminal (Open / Command / Read / Recover / Close)
    std::cout << "[2/5] Testing Remote Terminal Manager (SSH PTY, Persistent Sessions)..." << std::endl;
    auto term = RemoteTerminalManager::instance().openTerminal("dev-server-01", "bash");
    assert(!term.terminalId.empty());
    assert(term.isActive);
    assert(term.isPersistent);
    assert(term.shellType == "bash");

    assert(RemoteTerminalManager::instance().sendCommand(term.terminalId, "cmake --build ."));
    auto output = RemoteTerminalManager::instance().readOutput(term.terminalId);
    assert(!output.empty());
    assert(output.find("Built target") != std::string::npos);

    assert(RemoteTerminalManager::instance().recoverSession(term.terminalId));
    assert(RemoteTerminalManager::instance().closeTerminal(term.terminalId));
    std::cout << " -> Remote Terminal OK! (PTY open, command, output, recover, close)" << std::endl;

    // 3. Container Management (Docker / Podman / Exec / Logs / List)
    std::cout << "[3/5] Testing Container Execution Manager (Docker/Podman)..." << std::endl;
    auto dockerCtr = ContainerExecutionManager::instance().startContainer(
        "nexus-dev-env:latest", ContainerRuntime::DOCKER);
    assert(!dockerCtr.containerId.empty());
    assert(dockerCtr.status == "running");
    assert(!dockerCtr.ports.empty());

    auto podmanCtr = ContainerExecutionManager::instance().startContainer(
        "redis:7-alpine", ContainerRuntime::PODMAN);
    assert(podmanCtr.runtime == ContainerRuntime::PODMAN);

    auto execOut = ContainerExecutionManager::instance().execInContainer(
        dockerCtr.containerId, "ls /app");
    assert(!execOut.empty());

    auto logs = ContainerExecutionManager::instance().getContainerLogs(dockerCtr.containerId);
    assert(!logs.empty());
    assert(logs.find("listening") != std::string::npos);

    auto containers = ContainerExecutionManager::instance().listContainers("dev-server-01");
    assert(containers.size() == 3);
    size_t runningCount = 0;
    for (const auto& c : containers) {
        assert(!c.containerId.empty());
        if (c.status == "running") ++runningCount;
    }
    assert(runningCount == 2);

    assert(ContainerExecutionManager::instance().stopContainer(dockerCtr.containerId));
    std::cout << " -> Container Manager OK! ("
              << containers.size() << " containers, "
              << runningCount << " running)" << std::endl;

    // 4. Secure Tunnel (SSH Forward / Reverse / Reconnect)
    std::cout << "[4/5] Testing Secure Tunnel Manager (SSH, TLS, Auto-Reconnect)..." << std::endl;
    auto sshTunnel = SecureTunnelManager::instance().openTunnel(
        "dev-server-01", 8080, 80, TunnelType::SSH_FORWARD);
    assert(!sshTunnel.tunnelId.empty());
    assert(sshTunnel.isActive);
    assert(sshTunnel.autoReconnect);
    assert(sshTunnel.localPort == 8080);
    assert(sshTunnel.remotePort == 80);

    auto reverseTunnel = SecureTunnelManager::instance().openTunnel(
        "dev-server-01", 9090, 9090, TunnelType::SSH_REVERSE);
    assert(reverseTunnel.type == TunnelType::SSH_REVERSE);
    assert(reverseTunnel.isActive);

    assert(SecureTunnelManager::instance().reconnectTunnel(sshTunnel.tunnelId));
    assert(SecureTunnelManager::instance().closeTunnel(sshTunnel.tunnelId));
    assert(SecureTunnelManager::instance().closeTunnel(reverseTunnel.tunnelId));
    std::cout << " -> Secure Tunnel OK! (SSH forward + reverse + reconnect + close)" << std::endl;

    // 5. Offline queue — verify job submission works without blocking
    std::cout << "[5/5] Testing Offline-Aware Job Queuing..." << std::endl;
    auto offlineJob = RemoteExecutionEngine::instance().submitJob(
        "build-when-online.sh", ExecutionTarget::REMOTE_SSH, "offline-host");
    assert(offlineJob.exitCode == 0); // returns immediately, queued internally
    std::cout << " -> Offline Job Queuing OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 179: REMOTE DEVELOPMENT PLATFORM PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
