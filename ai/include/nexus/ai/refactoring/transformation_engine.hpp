#ifndef NEXUS_TRANSFORMATION_ENGINE_HPP
#define NEXUS_TRANSFORMATION_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

enum class RefactoringKind {
    RENAME_SYMBOL,
    EXTRACT_METHOD,
    EXTRACT_CLASS,
    INLINE_VARIABLE,
    RAW_PTR_TO_SMART_PTR,
    NULL_TO_NULLPTR,
    TYPEDEF_TO_USING,
    LEGACY_ENUM_TO_ENUM_CLASS,
    MANUAL_LOCK_TO_SCOPED_LOCK
};

struct TransformationPlan {
    RefactoringKind kind;
    std::string targetSymbol;
    std::string beforePreview;
    std::string afterPreview;
    std::vector<std::string> affectedFiles;
    double riskScore{0.0};    // 0.0 (safe) to 1.0 (breaking)
    bool requiresApproval{true};
};

class TransformationEngine {
public:
    static TransformationEngine& instance();

    TransformationPlan planRefactoring(RefactoringKind kind, const std::string& targetSymbol);
    std::vector<TransformationPlan> planModernCppMigration(const std::string& workspacePath);

private:
    TransformationEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_TRANSFORMATION_ENGINE_HPP
