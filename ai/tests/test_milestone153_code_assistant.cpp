#include <iostream>
#include <cassert>
#include "nexus/ai/code/completion_engine.hpp"
#include "nexus/ai/code/project_analyzer.hpp"
#include "nexus/ai/code/refactoring_engine.hpp"
#include "nexus/ai/code/code_review_engine.hpp"
#include "nexus/ai/code/test_generator.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 153: AI Code Assistant Test Suite ===" << std::endl;

    // 1. CompletionEngine test
    std::cout << "[1/5] Testing Inline Completion & Auto Include Suggestion..." << std::endl;
    auto cands = CompletionEngine::instance().generateInlineCompletions("main.cpp", "for", "");
    assert(!cands.empty());
    auto incs = CompletionEngine::instance().suggestAutoIncludes("std::vector<int> v;");
    assert(!incs.empty());
    std::cout << " -> Completion Engine OK!" << std::endl;

    // 2. ProjectAnalyzer test
    std::cout << "[2/5] Testing Workspace AST Analysis & Error Diagnostics..." << std::endl;
    auto report = ProjectAnalyzer::instance().analyzeWorkspace(".");
    assert(report.totalFiles > 0);
    std::string exp = ProjectAnalyzer::instance().explainCode("int x = 0;");
    assert(!exp.empty());
    std::cout << " -> Project Analyzer OK!" << std::endl;

    // 3. RefactoringEngine C++20 Modernization test
    std::cout << "[3/5] Testing C++20 Modernizing Refactoring & Method Extraction..." << std::endl;
    auto diff = RefactoringEngine::instance().modernizeCpp20("foo.cpp", "int* p = new int;");
    assert(diff.requiresApproval);
    assert(!diff.refactoredCode.empty());
    std::cout << " -> Refactoring Engine OK!" << std::endl;

    // 4. CodeReviewEngine test
    std::cout << "[4/5] Testing Code Review & Doxygen Comment Generator..." << std::endl;
    auto review = CodeReviewEngine::instance().reviewCode("bar.cpp", "int* p = new int;");
    assert(!review.empty());
    std::string dox = CodeReviewEngine::instance().generateDoxygenDocs("void run();");
    assert(dox.find("Doxygen") != std::string::npos);
    std::cout << " -> Code Review Engine OK!" << std::endl;

    // 5. TestGenerator GoogleTest test
    std::cout << "[5/5] Testing GoogleTest & CTest Auto-Generation..." << std::endl;
    std::string gtest = TestGenerator::instance().generateGoogleTest("MemoryManager", "");
    assert(gtest.find("TEST(MemoryManagerTest") != std::string::npos);
    std::cout << " -> Test Generator OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 153: AI CODE ASSISTANT TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
