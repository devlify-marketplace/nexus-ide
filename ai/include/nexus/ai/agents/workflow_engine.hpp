#ifndef NEXUS_WORKFLOW_ENGINE_HPP
#define NEXUS_WORKFLOW_ENGINE_HPP

#include <string>
#include <vector>
#include <future>
#include "nexus/ai/agents/agent_manager.hpp"

namespace nexus::ai {

struct WorkflowStep {
    std::string stepId;
    std::string agentRole;
    std::string taskDescription;
    std::vector<std::string> dependencies;
    bool completed{false};
};

class WorkflowEngine {
public:
    static WorkflowEngine& instance();

    std::string createWorkflow(const std::vector<WorkflowStep>& steps);
    bool executeWorkflowSequential(const std::string& workflowId);
    std::future<bool> executeWorkflowAsync(const std::string& workflowId);
    bool cancelWorkflow(const std::string& workflowId);

private:
    WorkflowEngine() = default;
    std::unordered_map<std::string, std::vector<WorkflowStep>> m_workflows;
};

} // namespace nexus::ai

#endif // NEXUS_WORKFLOW_ENGINE_HPP
