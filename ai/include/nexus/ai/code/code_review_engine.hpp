#ifndef NEXUS_CODE_REVIEW_ENGINE_HPP
#define NEXUS_CODE_REVIEW_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ReviewFinding {
    std::string severity; // "ERROR", "WARNING", "INFO"
    size_t lineNumber;
    std::string category; // "Memory", "ThreadSafety", "Performance"
    std::string message;
    std::string suggestion;
};

class CodeReviewEngine {
public:
    static CodeReviewEngine& instance();

    std::vector<ReviewFinding> reviewCode(const std::string& filePath, const std::string& code);
    std::string generateDoxygenDocs(const std::string& code);

private:
    CodeReviewEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_CODE_REVIEW_ENGINE_HPP
