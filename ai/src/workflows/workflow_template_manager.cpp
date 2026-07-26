#include "nexus/ai/workflows/workflow_template_manager.hpp"

namespace nexus::ai {

WorkflowTemplateManager& WorkflowTemplateManager::instance() {
    static WorkflowTemplateManager inst;
    return inst;
}

std::vector<WorkflowTemplate> WorkflowTemplateManager::listTemplates() {
    return {
        {
            "FullCodeQualityPipeline", "C++",
            {"Analyze Code", "Generate Unit Tests", "Run Tests",
             "Analyze Results", "Generate Fix Suggests", "Update Documentation", "Prepare Git Commit"},
            "End-to-end code quality pipeline: static analysis, test generation, doc sync, and PR prep"
        },
        {
            "SecurityScan", "Any",
            {"SAST Scan", "Secret Detection", "Dependency Audit", "Generate Report"},
            "Full workspace security audit pipeline"
        },
        {
            "ReleasePipeline", "Any",
            {"Run Full Tests", "Bump Version", "Build Release Artifacts",
             "Generate Release Notes", "Wait for Approval", "Publish"},
            "Automated semantic version release pipeline"
        }
    };
}

WorkflowTemplate WorkflowTemplateManager::getTemplate(const std::string& name) {
    for (const auto& tmpl : listTemplates()) {
        if (tmpl.name == name) return tmpl;
    }
    return {name, "Unknown", {}, "Custom workflow template"};
}

} // namespace nexus::ai
