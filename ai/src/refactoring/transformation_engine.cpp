#include "nexus/ai/refactoring/transformation_engine.hpp"

namespace nexus::ai {

TransformationEngine& TransformationEngine::instance() {
    static TransformationEngine inst;
    return inst;
}

TransformationPlan TransformationEngine::planRefactoring(RefactoringKind kind, const std::string& targetSymbol) {
    TransformationPlan plan;
    plan.kind = kind;
    plan.targetSymbol = targetSymbol;
    plan.requiresApproval = true;

    switch (kind) {
    case RefactoringKind::RAW_PTR_TO_SMART_PTR:
        plan.beforePreview = "AIProvider* m_activeProvider;";
        plan.afterPreview = "std::unique_ptr<AIProvider> m_activeProvider;";
        plan.affectedFiles = {"include/nexus/ai/ai_platform.hpp", "src/ai_platform.cpp"};
        plan.riskScore = 0.08;
        break;
    case RefactoringKind::NULL_TO_NULLPTR:
        plan.beforePreview = "if (ptr == NULL) return;";
        plan.afterPreview = "if (ptr == nullptr) return;";
        plan.affectedFiles = {"src/legacy.cpp"};
        plan.riskScore = 0.01;
        break;
    case RefactoringKind::TYPEDEF_TO_USING:
        plan.beforePreview = "typedef std::vector<float> EmbeddingVec;";
        plan.afterPreview = "using EmbeddingVec = std::vector<float>;";
        plan.affectedFiles = {"include/nexus/ai/vector/vector_database.hpp"};
        plan.riskScore = 0.02;
        break;
    default:
        plan.beforePreview = "// original code";
        plan.afterPreview = "// refactored code";
        plan.riskScore = 0.05;
        break;
    }
    return plan;
}

std::vector<TransformationPlan> TransformationEngine::planModernCppMigration(const std::string& workspacePath) {
    (void)workspacePath;
    return {
        planRefactoring(RefactoringKind::NULL_TO_NULLPTR, "NULL checks"),
        planRefactoring(RefactoringKind::TYPEDEF_TO_USING, "EmbeddingVec"),
        planRefactoring(RefactoringKind::MANUAL_LOCK_TO_SCOPED_LOCK, "mutex locks")
    };
}

} // namespace nexus::ai
