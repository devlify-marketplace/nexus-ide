#ifndef NEXUS_REFACTORING_ENGINE_HPP
#define NEXUS_REFACTORING_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct RefactorDiff {
    std::string filePath;
    std::string originalCode;
    std::string refactoredCode;
    std::string description;
    bool requiresApproval{true};
};

class RefactoringEngine {
public:
    static RefactoringEngine& instance();

    RefactorDiff modernizeCpp20(const std::string& filePath, const std::string& code);
    RefactorDiff extractMethod(const std::string& filePath, const std::string& code, const std::string& newMethodName);
    RefactorDiff renameSymbol(const std::string& filePath, const std::string& code, const std::string& oldName, const std::string& newName);

private:
    RefactoringEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_REFACTORING_ENGINE_HPP
