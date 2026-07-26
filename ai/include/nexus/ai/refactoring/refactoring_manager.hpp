#ifndef NEXUS_REFACTORING_MANAGER_HPP
#define NEXUS_REFACTORING_MANAGER_HPP

#include <string>

namespace nexus::ai {

class RefactoringManager {
public:
    static RefactoringManager& instance();

    bool initializeRefactoringSession(const std::string& workspacePath);
    bool rollbackLastRefactoring();

private:
    RefactoringManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_REFACTORING_MANAGER_HPP
