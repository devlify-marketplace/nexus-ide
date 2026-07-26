#include "nexus/ai/code/code_review_engine.hpp"

namespace nexus::ai {

CodeReviewEngine& CodeReviewEngine::instance() {
    static CodeReviewEngine inst;
    return inst;
}

std::vector<ReviewFinding> CodeReviewEngine::reviewCode(const std::string& filePath, const std::string& code) {
    (void)filePath;
    std::vector<ReviewFinding> findings;
    if (code.find("new ") != std::string::npos) {
        findings.push_back({"WARNING", 12, "Memory", "Raw memory allocation detected. Use std::make_unique.", "Replace new with std::make_unique"});
    }
    return findings;
}

std::string CodeReviewEngine::generateDoxygenDocs(const std::string& code) {
    return "/**\n * @brief Auto-generated Doxygen doc\n */\n" + code;
}

} // namespace nexus::ai
