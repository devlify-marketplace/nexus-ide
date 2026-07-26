#include <iostream>
#include <cassert>
#include "nexus/ai/reviews/review_assistant.hpp"
#include "nexus/ai/collaboration/issue_assistant.hpp"
#include "nexus/ai/policies/enterprise_policy_manager.hpp"
#include "nexus/ai/collaboration/collaboration_manager.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 162: AI Collaboration Platform Test Suite ===" << std::endl;

    // 1. Pull Request Code Review Assistant
    std::cout << "[1/4] Testing AI Pull Request Code Review Generation..." << std::endl;
    auto prReview = ReviewAssistant::instance().generatePullRequestReview("diff --git a/main.cpp b/main.cpp");
    assert(prReview.riskLevel == "LOW");
    assert(prReview.testCoverageEstimate > 80.0);
    std::cout << " -> PR Code Review OK!" << std::endl;

    // 2. Automated Issue Decomposition
    std::cout << "[2/4] Testing Issue Task Decomposition & Priority Assignment..." << std::endl;
    auto issueDecomp = IssueAssistant::instance().decomposeIssue("Memory leak in vector indexing");
    assert(issueDecomp.priority == "P0");
    assert(!issueDecomp.subtasks.empty());
    std::cout << " -> Issue Decomposition OK!" << std::endl;

    // 3. Enterprise Policy Governance
    std::cout << "[3/4] Testing Enterprise Policy & Role-Based Action Validation..." << std::endl;
    assert(!EnterprisePolicyManager::instance().isActionAllowed(UserRole::DEVELOPER, "DEPLOY_PRODUCTION"));
    assert(EnterprisePolicyManager::instance().isActionAllowed(UserRole::ADMIN, "DEPLOY_PRODUCTION"));
    std::cout << " -> Enterprise Governance OK!" << std::endl;

    // 4. Meeting Notes & Action Item Extraction
    std::cout << "[4/4] Testing Meeting Action Item & Decision Summary Engine..." << std::endl;
    auto meetingSum = CollaborationManager::instance().summarizeMeetingNotes("Meeting on sprint 15");
    assert(!meetingSum.actionItems.empty());
    assert(!meetingSum.keyDecisions.empty());
    std::cout << " -> Meeting Action Item Summary OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 162: AI COLLABORATION PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
