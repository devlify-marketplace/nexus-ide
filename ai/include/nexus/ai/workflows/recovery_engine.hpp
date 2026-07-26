#ifndef NEXUS_RECOVERY_ENGINE_HPP
#define NEXUS_RECOVERY_ENGINE_HPP

#include <string>

namespace nexus::ai {

struct RecoveryCheckpoint {
    std::string checkpointId;
    std::string workflowId;
    size_t completedStepCount{0};
    std::string snapshotPath;
};

class RecoveryEngine {
public:
    static RecoveryEngine& instance();

    RecoveryCheckpoint createCheckpoint(const std::string& workflowId, size_t completedSteps);
    bool rollbackToCheckpoint(const std::string& checkpointId);
    bool resumeFromCheckpoint(const std::string& checkpointId);

private:
    RecoveryEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_RECOVERY_ENGINE_HPP
