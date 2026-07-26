#ifndef NEXUS_WORKFLOW_MANAGER_HPP
#define NEXUS_WORKFLOW_MANAGER_HPP

#include <string>
#include <vector>
#include <functional>

namespace nexus::ai {

enum class WorkflowStatus {
    PENDING,
    RUNNING,
    AWAITING_APPROVAL,
    COMPLETED,
    FAILED,
    ROLLED_BACK
};

struct WorkflowStep {
    std::string name;
    std::string description;
    bool requiresApproval{false};
    WorkflowStatus status{WorkflowStatus::PENDING};
};

struct WorkflowInstance {
    std::string workflowId;
    std::string templateName;
    std::vector<WorkflowStep> steps;
    WorkflowStatus status{WorkflowStatus::PENDING};
};

class WorkflowManager {
public:
    static WorkflowManager& instance();

    WorkflowInstance createWorkflow(const std::string& templateName);
    bool executeWorkflow(WorkflowInstance& workflow);
    bool approveStep(const std::string& workflowId, size_t stepIndex);
    bool cancelWorkflow(const std::string& workflowId);

private:
    WorkflowManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_WORKFLOW_MANAGER_HPP
