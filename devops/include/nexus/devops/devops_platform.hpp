#ifndef NEXUS_DEVOPS_PLATFORM_HPP
#define NEXUS_DEVOPS_PLATFORM_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::devops {

struct ContainerInfo {
    std::string id;
    std::string name;
    std::string image;
    std::string status;
};

struct PodInfo {
    std::string name;
    std::string ns;
    std::string status;
    std::size_t restartCount;
};

class DockerPlatformManager {
public:
    static DockerPlatformManager& instance();
    std::vector<ContainerInfo> listContainers();
    bool buildImage(const std::string& dockerfilePath, const std::string& tag);
};

class KubernetesPlatform {
public:
    static KubernetesPlatform& instance();
    std::vector<PodInfo> getPods(const std::string& namespaceName = "default");
    bool applyManifest(const std::string& yamlContent);
};

class TerraformEngine {
public:
    std::string planInfrastructure(const std::string& tfDir);
    bool applyInfrastructure(const std::string& tfDir);
};

class CICDPipelineOrchestrator {
public:
    bool triggerPipeline(const std::string& pipelineId);
    [[nodiscard]] std::string getPipelineLogs(const std::string& pipelineId) const;
};

} // namespace nexus::devops

#endif // NEXUS_DEVOPS_PLATFORM_HPP
