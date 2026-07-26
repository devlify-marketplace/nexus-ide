#ifndef NEXUS_DEVOPS_MANAGER_HPP
#define NEXUS_DEVOPS_MANAGER_HPP

#include <string>

namespace nexus::ai {

class DevOpsManager {
public:
    static DevOpsManager& instance();

    bool triggerCloudDeployment(const std::string& environment = "staging");

private:
    DevOpsManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DEVOPS_MANAGER_HPP
