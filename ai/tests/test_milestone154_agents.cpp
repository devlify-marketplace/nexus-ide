#include <iostream>
#include <cassert>
#include "nexus/ai/agents/approval_manager.hpp"
#include "nexus/ai/tools/tool_registry.hpp"
#include "nexus/ai/agents/agent_manager.hpp"
#include "nexus/ai/agents/workflow_engine.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 154: AI Agent Framework Test Suite ===" << std::endl;

    // 1. Tool Registry & Approval Manager
    std::cout << "[1/4] Testing Tool Registry & Safety Approval Manager..." << std::endl;
    ApprovalManager::instance().setAutoApprovalForLowRisk(true);
    auto lowRes = ToolRegistry::instance().executeTool("read_file", {"main.cpp"});
    assert(lowRes.success);

    bool userPrompted = false;
    ApprovalManager::instance().setApprovalCallback([&userPrompted](const ActionRequest& req) {
        (void)req;
        userPrompted = true;
        return true; // Approve
    });
    auto highRes = ToolRegistry::instance().executeTool("execute_build", {});
    assert(highRes.success);
    assert(userPrompted);
    std::cout << " -> Tool Registry & Approval Gates OK!" << std::endl;

    // 2. Specialized Agents Registration
    std::cout << "[2/4] Verifying 13 Specialized Agent Roles..." << std::endl;
    auto roles = AgentManager::instance().getAvailableRoles();
    assert(roles.size() >= 13);
    auto arch = AgentManager::instance().getAgent("Software Architect");
    assert(arch.roleName == "Software Architect");
    std::cout << " -> 13 Specialized Agent Roles OK!" << std::endl;

    // 3. Workflow DAG Engine
    std::cout << "[3/4] Testing Sequential & Async Workflow Engine..." << std::endl;
    std::vector<WorkflowStep> steps = {
        {"STEP1", "Software Architect", "Design modular architecture", {}, false},
        {"STEP2", "Backend Engineer", "Implement C++ backend handlers", {"STEP1"}, false}
    };
    std::string wfId = WorkflowEngine::instance().createWorkflow(steps);
    assert(!wfId.empty());
    assert(WorkflowEngine::instance().executeWorkflowSequential(wfId));
    std::cout << " -> Workflow DAG Engine OK!" << std::endl;

    // 4. Async Execution & Audit Logging
    std::cout << "[4/4] Verifying Audit Logging & Non-Blocking Async Workflows..." << std::endl;
    auto fut = WorkflowEngine::instance().executeWorkflowAsync(wfId);
    assert(fut.get());
    auto audit = ApprovalManager::instance().getApprovalAuditLog();
    assert(!audit.empty());
    std::cout << " -> Non-Blocking Async Workflows & Audit Logs OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 154: AI AGENT FRAMEWORK TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
