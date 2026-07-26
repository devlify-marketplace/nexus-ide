#ifndef NEXUS_CONTAINER_EXECUTION_MANAGER_HPP
#define NEXUS_CONTAINER_EXECUTION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

enum class ContainerRuntime { DOCKER, PODMAN };

struct ContainerInfo {
    std::string containerId;
    std::string imageName;
    ContainerRuntime runtime{ContainerRuntime::DOCKER};
    std::string status; // "running", "stopped", "exited"
    std::vector<std::string> ports; // "8080:80"
};

class ContainerExecutionManager {
public:
    static ContainerExecutionManager& instance();

    ContainerInfo startContainer(const std::string& imageName,
                                  ContainerRuntime runtime = ContainerRuntime::DOCKER);
    bool stopContainer(const std::string& containerId);
    std::string execInContainer(const std::string& containerId,
                                 const std::string& command);
    std::string getContainerLogs(const std::string& containerId);
    std::vector<ContainerInfo> listContainers(const std::string& remoteHostId);

private:
    ContainerExecutionManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_CONTAINER_EXECUTION_MANAGER_HPP
