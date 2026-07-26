#include <iostream>
#include <cassert>
#include "nexus/ai/software_engineer/software_engineer_agent.hpp"
#include "nexus/ai/software_engineer/debug_assistant.hpp"
#include "nexus/ai/software_engineer/security_advisor.hpp"
#include "nexus/ai/software_engineer/performance_advisor.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 158: AI Software Engineering Platform Test Suite ===" << std::endl;

    // 1. Feature Architecture Planning
    std::cout << "[1/4] Testing Autonomous Architecture & Task Breakdown Planning..." << std::endl;
    auto plan = SoftwareEngineerAgent::instance().planFeature("Add multi-threaded vector indexing");
    assert(!plan.title.empty());
    assert(plan.milestones.size() >= 4);
    std::cout << " -> Feature Planning OK!" << std::endl;

    // 2. DebugAssistant Self-Healing Code Fixes
    std::cout << "[2/4] Testing DebugAssistant Root Cause Analysis & Self-Healing Fix Previews..." << std::endl;
    auto errReport = DebugAssistant::instance().analyzeCompilerError("fatal error: C2065: template parameter missing");
    assert(errReport.requiresApproval);
    assert(!errReport.patchDiff.empty());

    auto traceReport = DebugAssistant::instance().analyzeStackTrace("Segmentation fault at 0x0000000");
    assert(!traceReport.patchDiff.empty());
    std::cout << " -> DebugAssistant Self-Healing Code Fixes OK!" << std::endl;

    // 3. Security Advisor Scan
    std::cout << "[3/4] Testing Workspace Security Vulnerability Audit..." << std::endl;
    auto secIssues = SecurityAdvisor::instance().scanWorkspaceSecurity(".");
    assert(!secIssues.empty());
    assert(secIssues[0].severity == "HIGH");
    std::cout << " -> Security Advisor Audit OK!" << std::endl;

    // 4. Performance Advisor Profiling
    std::cout << "[4/4] Testing Performance Bottleneck Profiling & Optimization Suggestions..." << std::endl;
    auto perfRecs = PerformanceAdvisor::instance().auditWorkspacePerformance(".");
    assert(!perfRecs.empty());
    assert(perfRecs[0].estimatedSpeedupFactor > 1.0);
    std::cout << " -> Performance Advisor Audit OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 158: AI SOFTWARE ENGINEER TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
