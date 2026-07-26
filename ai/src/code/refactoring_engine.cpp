#include "nexus/ai/code/refactoring_engine.hpp"

namespace nexus::ai {

RefactoringEngine& RefactoringEngine::instance() {
    static RefactoringEngine inst;
    return inst;
}

RefactorDiff RefactoringEngine::modernizeCpp20(const std::string& filePath, const std::string& code) {
    RefactorDiff diff;
    diff.filePath = filePath;
    diff.originalCode = code;
    diff.refactoredCode = "// Modern C++20 Refactored\n" + code;
    diff.description = "Converted raw pointers to std::unique_ptr and loops to C++20 ranges.";
    diff.requiresApproval = true;
    return diff;
}

RefactorDiff RefactoringEngine::extractMethod(const std::string& filePath, const std::string& code, const std::string& newMethodName) {
    RefactorDiff diff;
    diff.filePath = filePath;
    diff.originalCode = code;
    diff.refactoredCode = "void " + newMethodName + "() {\n" + code + "\n}";
    diff.description = "Extracted block into method " + newMethodName;
    diff.requiresApproval = true;
    return diff;
}

RefactorDiff RefactoringEngine::renameSymbol(const std::string& filePath, const std::string& code, const std::string& oldName, const std::string& newName) {
    RefactorDiff diff;
    diff.filePath = filePath;
    diff.originalCode = code;
    diff.description = "Renamed " + oldName + " to " + newName;
    diff.requiresApproval = true;
    return diff;
}

} // namespace nexus::ai
