#include "nexus/ai/software_engineer/software_engineer_agent.hpp"
#include "nexus/ai/software_engineer/debug_assistant.hpp"

namespace nexus::ai {

SoftwareEngineerAgent& SoftwareEngineerAgent::instance() {
    static SoftwareEngineerAgent inst;
    return inst;
}

EngineeringPlan SoftwareEngineerAgent::planFeature(const std::string& featureRequest) {
    (void)featureRequest;
    EngineeringPlan plan;
    plan.title = "Autonomous Software Engineering Feature Plan";
    plan.milestones = {"Architecture Design", "Core Implementation", "Unit Testing", "Documentation"};
    plan.targetFiles = {"src/core.cpp", "include/core.hpp"};
    plan.estimatedTimeMinutes = 45;
    return plan;
}

std::string SoftwareEngineerAgent::executeSelfHealingFix(const std::string& buildErrorLog) {
    auto report = DebugAssistant::instance().analyzeCompilerError(buildErrorLog);
    return report.patchDiff;
}

} // namespace nexus::ai
