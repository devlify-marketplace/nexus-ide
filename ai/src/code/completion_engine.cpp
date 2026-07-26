#include "nexus/ai/code/completion_engine.hpp"

namespace nexus::ai {

CompletionEngine& CompletionEngine::instance() {
    static CompletionEngine inst;
    return inst;
}

std::vector<CompletionCandidate> CompletionEngine::generateInlineCompletions(const std::string& filePath, const std::string& codePrefix, const std::string& codeSuffix) {
    (void)filePath;
    (void)codeSuffix;
    std::vector<CompletionCandidate> cands;
    if (codePrefix.find("for") != std::string::npos) {
        cands.push_back({"for (auto&& item : container) {\n    // process\n}", "Range-based for loop", 0.95f});
    } else {
        cands.push_back({"std::cout << \"Nexus AI Complete\" << std::endl;", "Stream output", 0.90f});
    }
    return cands;
}

std::string CompletionEngine::generateFunctionBody(const std::string& functionSignature) {
    return "{\n    // Auto-generated body by Nexus AI CompletionEngine\n    return 0;\n}";
}

std::vector<std::string> CompletionEngine::suggestAutoIncludes(const std::string& codeContext) {
    std::vector<std::string> includes;
    if (codeContext.find("std::vector") != std::string::npos) includes.push_back("#include <vector>");
    if (codeContext.find("std::string") != std::string::npos) includes.push_back("#include <string>");
    if (codeContext.find("std::jthread") != std::string::npos) includes.push_back("#include <thread>");
    return includes;
}

} // namespace nexus::ai
