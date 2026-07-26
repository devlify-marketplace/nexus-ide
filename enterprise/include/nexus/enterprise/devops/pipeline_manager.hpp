#ifndef NEXUS_PIPELINE_MANAGER_HPP
#define NEXUS_PIPELINE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::devops {

enum class PipelineType  { build, test, security, deployment, release, rollback };
enum class PipelineStatus { idle, running, awaitingApproval, succeeded, failed, cancelled };
enum class StageStatus    { idle, running, passed, failed, skipped };

struct PipelineStage {
    std::string stageId;
    std::string name;
    StageStatus status{StageStatus::idle};
    bool requiresApproval{false};
    unsigned int durationMs{0};
};

struct Pipeline {
    std::string pipelineId;
    std::string name;
    PipelineType type;
    std::string orgId;
    std::string workspaceId;
    std::vector<PipelineStage> stages;
    PipelineStatus status{PipelineStatus::idle};
    unsigned int currentStageIndex{0};
    unsigned int totalDurationMs{0};
};

class PipelineManager {
public:
    static PipelineManager& instance();

    Pipeline createPipeline(const std::string& name,
                             PipelineType type,
                             const std::string& orgId,
                             const std::string& workspaceId,
                             const std::vector<PipelineStage>& stages);

    bool startPipeline(const std::string& pipelineId);
    bool approveStage(const std::string& pipelineId);
    bool failPipeline(const std::string& pipelineId);
    bool cancelPipeline(const std::string& pipelineId);
    bool rollbackPipeline(const std::string& pipelineId);

    Pipeline* findPipeline(const std::string& pipelineId);
    const std::vector<Pipeline>& allPipelines() const;
    size_t successfulCount() const;

private:
    PipelineManager() = default;
    std::vector<Pipeline> _pipelines;
};

} // namespace nexus::enterprise::devops

#endif // NEXUS_PIPELINE_MANAGER_HPP
