#include <iostream>
#include <cassert>
#include "nexus/ai/workflows/workflow_manager.hpp"
#include "nexus/ai/workflows/workflow_scheduler.hpp"
#include "nexus/ai/workflows/workflow_template_manager.hpp"
#include "nexus/ai/workflows/recovery_engine.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 170: AI Workflow Automation Platform Test Suite ===" << std::endl;

    // 1. Multi-step Workflow Creation with Approval Gates
    std::cout << "[1/5] Testing Multi-Step Workflow Creation & Approval Gates..." << std::endl;
    auto wf = WorkflowManager::instance().createWorkflow("FullCodeQualityPipeline");
    assert(wf.workflowId.find("FullCodeQualityPipeline") != std::string::npos);
    assert(wf.steps.size() == 7);

    // Last step (Prepare Git Commit) must require approval
    assert(wf.steps.back().requiresApproval);

    // Non-destructive steps must NOT require approval
    assert(!wf.steps[0].requiresApproval);
    std::cout << " -> Workflow Creation & Approval Gates OK!" << std::endl;

    // 2. Workflow Execution — Pauses at Approval Step
    std::cout << "[2/5] Testing Workflow Execution Engine (Pause at Approval)..." << std::endl;
    assert(WorkflowManager::instance().executeWorkflow(wf));
    assert(wf.status == WorkflowStatus::AWAITING_APPROVAL);

    // User approves final step
    assert(WorkflowManager::instance().approveStep(wf.workflowId, 6));
    std::cout << " -> Workflow Execution & Approval OK!" << std::endl;

    // 3. Cron-based Workflow Scheduler
    std::cout << "[3/5] Testing Cron & Recurring Task Scheduler..." << std::endl;
    auto taskId = WorkflowScheduler::instance().scheduleTask(
        "SecurityScan", ScheduleType::CRON, "0 2 * * *");
    assert(!taskId.empty());

    auto pending = WorkflowScheduler::instance().listPendingTasks();
    assert(pending.size() >= 2);
    assert(pending[0].scheduleType == ScheduleType::CRON);

    assert(WorkflowScheduler::instance().cancelTask(taskId));
    std::cout << " -> Workflow Scheduler OK!" << std::endl;

    // 4. Workflow Template Library
    std::cout << "[4/5] Testing Workflow Template Library (C++, Security, Release)..." << std::endl;
    auto templates = WorkflowTemplateManager::instance().listTemplates();
    assert(templates.size() >= 3);

    auto tmpl = WorkflowTemplateManager::instance().getTemplate("ReleasePipeline");
    assert(tmpl.name == "ReleasePipeline");
    assert(!tmpl.stepNames.empty());
    std::cout << " -> Workflow Templates OK!" << std::endl;

    // 5. Checkpoint Creation, Rollback & Resume
    std::cout << "[5/5] Testing Recovery Engine Checkpoints, Rollback & Resume..." << std::endl;
    auto cp = RecoveryEngine::instance().createCheckpoint(wf.workflowId, 5);
    assert(!cp.checkpointId.empty());
    assert(cp.completedStepCount == 5);
    assert(!cp.snapshotPath.empty());

    assert(RecoveryEngine::instance().rollbackToCheckpoint(cp.checkpointId));
    assert(RecoveryEngine::instance().resumeFromCheckpoint(cp.checkpointId));
    std::cout << " -> Recovery Engine OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 170: AI WORKFLOW AUTOMATION TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
