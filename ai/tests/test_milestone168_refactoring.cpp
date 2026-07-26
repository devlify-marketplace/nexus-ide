#include <iostream>
#include <cassert>
#include "nexus/ai/refactoring/refactoring_manager.hpp"
#include "nexus/ai/refactoring/architecture_analyzer.hpp"
#include "nexus/ai/refactoring/transformation_engine.hpp"
#include "nexus/ai/refactoring/validation_engine.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 168: AI Refactoring Engine Test Suite ===" << std::endl;

    // 1. Refactoring Session Lifecycle
    std::cout << "[1/5] Testing Refactoring Session Init & Rollback Support..." << std::endl;
    assert(RefactoringManager::instance().initializeRefactoringSession("."));
    assert(RefactoringManager::instance().rollbackLastRefactoring());
    std::cout << " -> Refactoring Session & Rollback OK!" << std::endl;

    // 2. Architecture Smell Detection
    std::cout << "[2/5] Testing Architecture Analyzer (SOLID Violations & Coupling)..." << std::endl;
    auto smells = ArchitectureAnalyzer::instance().analyzeWorkspace(".");
    assert(smells.size() >= 2);
    assert(smells[0].smellType == "GOD_OBJECT");
    assert(!smells[0].recommendation.empty());
    std::cout << " -> Architecture Analyzer OK!" << std::endl;

    // 3. Individual Refactoring Plans with Preview & Approval Gate
    std::cout << "[3/5] Testing Transformation Engine Refactoring Plans..." << std::endl;
    auto rawPtrPlan = TransformationEngine::instance().planRefactoring(
        RefactoringKind::RAW_PTR_TO_SMART_PTR, "m_activeProvider");
    assert(rawPtrPlan.requiresApproval);
    assert(rawPtrPlan.riskScore < 0.2);
    assert(!rawPtrPlan.afterPreview.empty());

    auto nullPlan = TransformationEngine::instance().planRefactoring(
        RefactoringKind::NULL_TO_NULLPTR, "NULL checks");
    assert(nullPlan.riskScore < 0.05);
    std::cout << " -> Transformation Plans OK!" << std::endl;

    // 4. Modern C++20 Migration Batch Planning
    std::cout << "[4/5] Testing Modern C++20 Migration Batch Planner..." << std::endl;
    auto migrationPlans = TransformationEngine::instance().planModernCppMigration(".");
    assert(migrationPlans.size() >= 3);
    for (const auto& p : migrationPlans) {
        assert(p.requiresApproval);
    }
    std::cout << " -> Modern C++20 Migration Plans OK!" << std::endl;

    // 5. Pre-apply Safety Validation
    std::cout << "[5/5] Testing Pre-apply Safety Validation Engine..." << std::endl;
    auto validation = ValidationEngine::instance().validateTransformation(rawPtrPlan.afterPreview);
    assert(validation.compilationValid);
    assert(validation.testsPass);
    assert(validation.publicApiUnchanged);
    assert(validation.binaryCompatible);
    std::cout << " -> Safety Validation Engine OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 168: AI REFACTORING ENGINE TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
