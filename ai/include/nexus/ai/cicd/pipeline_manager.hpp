#ifndef NEXUS_PIPELINE_MANAGER_HPP
#define NEXUS_PIPELINE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct PipelineJob {
    std::string name;
    std::string runner; // "ubuntu-latest", "docker"
    std::vector<std::string> steps;
    bool isPassing{true};
};

class PipelineManager {
public:
    static PipelineManager& instance();

    std::string generateGitHubActionsWorkflow(const std::string& buildType = "CMake");
    std::vector<PipelineJob> parsePipelineJobs(const std::string& configYaml);

private:
    PipelineManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_PIPELINE_MANAGER_HPP
