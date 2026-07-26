#include "nexus/ai/agents/workflow_engine.hpp"

namespace nexus::ai {

WorkflowEngine& WorkflowEngine::instance() {
    static WorkflowEngine inst;
    return inst;
}

std::string WorkflowEngine::createWorkflow(const std::vector<WorkflowStep>& steps) {
    std::string id = "WF_" + std::to_string(m_workflows.size() + 1);
    m_workflows[id] = steps;
    return id;
}

bool WorkflowEngine::executeWorkflowSequential(const std::string& workflowId) {
    auto it = m_workflows.find(workflowId);
    if (it == m_workflows.end()) return false;

    for (auto& step : it->second) {
        auto res = AgentManager::instance().executeAgentTask(step.agentRole, step.taskDescription);
        if (!res.success) return false;
        step.completed = true;
    }
    return true;
}

std::future<bool> WorkflowEngine::executeWorkflowAsync(const std::string& workflowId) {
    return std::async(std::launch::async, [this, workflowId]() {
        return executeWorkflowSequential(workflowId);
    });
}

bool WorkflowEngine::cancelWorkflow(const std::string& workflowId) {
    auto it = m_workflows.find(workflowId);
    if (it != m_workflows.end()) {
        m_workflows.erase(it);
        return true;
    }
    return false;
}

} // namespace nexus::ai
