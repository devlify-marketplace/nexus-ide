#include "nexus/cloud/container_execution_manager.hpp"

namespace nexus::cloud {

ContainerExecutionManager& ContainerExecutionManager::instance() {
    static ContainerExecutionManager inst;
    return inst;
}

ContainerInfo ContainerExecutionManager::startContainer(const std::string& imageName,
                                                          ContainerRuntime runtime) {
    ContainerInfo info;
    info.containerId = "ctr-" + imageName.substr(0, 8) + "-001";
    info.imageName   = imageName;
    info.runtime     = runtime;
    info.status      = "running";
    info.ports       = {"8080:80", "5432:5432"};
    return info;
}

bool ContainerExecutionManager::stopContainer(const std::string& containerId) {
    (void)containerId;
    return true;
}

std::string ContainerExecutionManager::execInContainer(const std::string& containerId,
                                                         const std::string& command) {
    (void)containerId;
    return "[container] $ " + command + "\nOK\n";
}

std::string ContainerExecutionManager::getContainerLogs(const std::string& containerId) {
    (void)containerId;
    return "[2026-07-26T15:00:00Z] Container started successfully\n"
           "[2026-07-26T15:00:01Z] Application listening on :80\n";
}

std::vector<ContainerInfo> ContainerExecutionManager::listContainers(
    const std::string& remoteHostId) {
    (void)remoteHostId;
    return {
        {"ctr-nexus-de-001", "nexus-dev-env:latest", ContainerRuntime::DOCKER,  "running", {"8080:80"}},
        {"ctr-postgres-001", "postgres:16",           ContainerRuntime::DOCKER,  "running", {"5432:5432"}},
        {"ctr-redis-00-001", "redis:7-alpine",        ContainerRuntime::PODMAN,  "stopped", {"6379:6379"}},
    };
}

} // namespace nexus::cloud
