#include <iostream>
#include <cassert>
#include "nexus/ai/debugging/debugging_manager.hpp"
#include "nexus/ai/debugging/crash_analyzer.hpp"
#include "nexus/ai/debugging/root_cause_engine.hpp"
#include "nexus/ai/debugging/concurrency_analyzer.hpp"
#include "nexus/ai/debugging/fix_recommendation_engine.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 167: AI Autonomous Debugging Platform Test Suite ===" << std::endl;

    // 1. Debug Session Initialization
    std::cout << "[1/5] Testing Debug Session Initialization..." << std::endl;
    assert(DebuggingManager::instance().initializeDebugSession("."));
    std::cout << " -> Debug Session Init OK!" << std::endl;

    // 2. Crash & Core Dump Analysis
    std::cout << "[2/5] Testing Crash Analyzer & Stack Trace Analysis..." << std::endl;
    auto coreDump = CrashAnalyzer::instance().analyzeCoreDump("/tmp/core.1234");
    assert(coreDump.crashType == "SIGSEGV");
    assert(!coreDump.stackFrames.empty());
    assert(!coreDump.rootCauseSummary.empty());

    auto exceptionReport = CrashAnalyzer::instance().analyzeStackTrace("at operator new() ...");
    assert(exceptionReport.crashType == "EXCEPTION");
    std::cout << " -> Crash Analyzer OK!" << std::endl;

    // 3. Root Cause Analysis with Confidence Scoring
    std::cout << "[3/5] Testing Root Cause Engine with Evidence Chain..." << std::endl;
    auto rca = RootCauseEngine::instance().analyze(coreDump.rootCauseSummary);
    assert(rca.confidenceScore > 0.9);
    assert(rca.evidenceChain.size() >= 3);
    assert(!rca.alternativeExplanations.empty());
    std::cout << " -> Root Cause Engine OK!" << std::endl;

    // 4. Deadlock & Race Condition Concurrency Audit
    std::cout << "[4/5] Testing Deadlock & Race Condition Detection..." << std::endl;
    auto concIssues = ConcurrencyAnalyzer::instance().analyzeThreadSafety(".");
    assert(concIssues.size() >= 2);
    assert(concIssues[0].issueType == "DEADLOCK");
    assert(concIssues[1].issueType == "RACE_CONDITION");
    std::cout << " -> Concurrency Analyzer OK!" << std::endl;

    // 5. Fix Recommendation with Patch Preview & Approval Gate
    std::cout << "[5/5] Testing Fix Recommendation Engine with Approval Gate..." << std::endl;
    auto fixes = FixRecommendationEngine::instance().generateFixes(rca.primaryCause);
    assert(fixes.size() >= 2);
    assert(fixes[0].requiresApproval);
    assert(!fixes[0].patchDiff.empty());
    assert(fixes[0].regressionRisk < 0.1);
    std::cout << " -> Fix Recommendation Engine OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 167: AI AUTONOMOUS DEBUGGING TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
