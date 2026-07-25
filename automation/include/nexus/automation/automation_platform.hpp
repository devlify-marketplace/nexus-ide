#ifndef NEXUS_AUTOMATION_PLATFORM_HPP
#define NEXUS_AUTOMATION_PLATFORM_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::automation {

struct TaskAction {
    std::string actionId;
    std::string description;
    bool requiresApproval;
    bool approved;
};

class AIAgentManager {
public:
    static AIAgentManager& instance();
    std::string dispatchTask(const std::string& agentType, const std::string& task);
    [[nodiscard]] std::size_t getRegisteredAgentCount() const { return 13; }
private:
    AIAgentManager() = default;
};

class WorkflowEngine {
public:
    std::string createWorkflowDAG(const std::vector<std::string>& steps);
    bool executeWorkflow(const std::string& workflowId);
};

class SafetyApprovalFramework {
public:
    static SafetyApprovalFramework& instance();
    bool requestUserApproval(const TaskAction& action);
    [[nodiscard]] bool isActionApproved(const std::string& actionId) const;
private:
    SafetyApprovalFramework() = default;
    std::unordered_map<std::string, bool> m_approvals;
};

class ProjectPlannerEngine {
public:
    std::vector<std::string> generateMilestonePlan(const std::string& projectGoal);
};

} // namespace nexus::automation

#endif // NEXUS_AUTOMATION_PLATFORM_HPP
