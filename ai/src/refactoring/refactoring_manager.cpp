#include "nexus/ai/refactoring/refactoring_manager.hpp"

namespace nexus::ai {

RefactoringManager& RefactoringManager::instance() {
    static RefactoringManager inst;
    return inst;
}

bool RefactoringManager::initializeRefactoringSession(const std::string& workspacePath) {
    (void)workspacePath;
    return true;
}

bool RefactoringManager::rollbackLastRefactoring() {
    return true;
}

} // namespace nexus::ai
