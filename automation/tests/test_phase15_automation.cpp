#include <iostream>
#include <cassert>
#include "nexus/automation/automation_platform.hpp"

using namespace nexus::automation;

int main() {
    std::cout << "=== Nexus IDE Phase 15: Autonomous AI Engine & Automation Test Suite ===" << std::endl;

    // 1. AI Agent Manager & 13 Specialized Roles
    std::cout << "[1/4] Testing AI Agent Manager & 13 Specialized Agent Roles..." << std::endl;
    assert(AIAgentManager::instance().getRegisteredAgentCount() == 13);
    std::string res = AIAgentManager::instance().dispatchTask("ReleaseEngine", "Prepare v1.0 release notes");
    assert(res.find("ReleaseEngine Agent") != std::string::npos);
    std::cout << " -> AI Agent Manager OK!" << std::endl;

    // 2. Workflow DAG Engine
    std::cout << "[2/4] Testing Workflow DAG Task Execution..." << std::endl;
    WorkflowEngine wf;
    std::string dagId = wf.createWorkflowDAG({"Build", "Test", "Deploy"});
    assert(wf.executeWorkflow(dagId));
    std::cout << " -> Workflow DAG Engine OK!" << std::endl;

    // 3. Safety & User Approval System
    std::cout << "[3/4] Testing Safety & User Approval Framework..." << std::endl;
    TaskAction action{"act-101", "Delete unused cloud resources", true, false};
    assert(SafetyApprovalFramework::instance().requestUserApproval(action));
    assert(SafetyApprovalFramework::instance().isActionApproved("act-101"));
    std::cout << " -> Safety Approval Framework OK!" << std::endl;

    // 4. Project Planner Engine
    std::cout << "[4/4] Testing Project Milestone Planner..." << std::endl;
    ProjectPlannerEngine planner;
    auto milestones = planner.generateMilestonePlan("Build Cloud Microservices");
    assert(!milestones.empty());
    std::cout << " -> Project Planner OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 15: AUTONOMOUS AI ENGINE TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
