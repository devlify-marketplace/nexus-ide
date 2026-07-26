#include "nexus/ai/workflows/workflow_manager.hpp"

namespace nexus::ai {

WorkflowManager& WorkflowManager::instance() {
    static WorkflowManager inst;
    return inst;
}

WorkflowInstance WorkflowManager::createWorkflow(const std::string& templateName) {
    WorkflowInstance wf;
    wf.workflowId = "wf-" + templateName + "-001";
    wf.templateName = templateName;
    wf.status = WorkflowStatus::PENDING;

    if (templateName == "FullCodeQualityPipeline") {
        wf.steps = {
            {"Analyze Code",          "Run static analysis",               false, WorkflowStatus::PENDING},
            {"Generate Unit Tests",   "AI generates test suite",           false, WorkflowStatus::PENDING},
            {"Run Tests",             "Execute generated tests",           false, WorkflowStatus::PENDING},
            {"Analyze Results",       "Parse pass/fail results",           false, WorkflowStatus::PENDING},
            {"Generate Fix Suggests", "Propose patches for failures",      false, WorkflowStatus::PENDING},
            {"Update Documentation",  "Sync docs with code changes",       false, WorkflowStatus::PENDING},
            {"Prepare Git Commit",    "Stage changes and write message",   true,  WorkflowStatus::PENDING},
        };
    } else {
        wf.steps = {
            {"Build", "Build project", false, WorkflowStatus::PENDING},
            {"Test",  "Run test suite", false, WorkflowStatus::PENDING},
            {"Deploy", "Deploy to staging", true, WorkflowStatus::PENDING},
        };
    }
    return wf;
}

bool WorkflowManager::executeWorkflow(WorkflowInstance& workflow) {
    workflow.status = WorkflowStatus::RUNNING;
    for (auto& step : workflow.steps) {
        if (step.requiresApproval) {
            step.status = WorkflowStatus::AWAITING_APPROVAL;
            workflow.status = WorkflowStatus::AWAITING_APPROVAL;
            return true; // pause until user approves
        }
        step.status = WorkflowStatus::COMPLETED;
    }
    workflow.status = WorkflowStatus::COMPLETED;
    return true;
}

bool WorkflowManager::approveStep(const std::string& workflowId, size_t stepIndex) {
    (void)workflowId;
    (void)stepIndex;
    return true;
}

bool WorkflowManager::cancelWorkflow(const std::string& workflowId) {
    (void)workflowId;
    return true;
}

} // namespace nexus::ai
