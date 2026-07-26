#ifndef NEXUS_COMPLETION_ENGINE_HPP
#define NEXUS_COMPLETION_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct CompletionCandidate {
    std::string text;
    std::string detail;
    float score{0.0f};
};

class CompletionEngine {
public:
    static CompletionEngine& instance();

    std::vector<CompletionCandidate> generateInlineCompletions(const std::string& filePath, const std::string& codePrefix, const std::string& codeSuffix);
    std::string generateFunctionBody(const std::string& functionSignature);
    std::vector<std::string> suggestAutoIncludes(const std::string& codeContext);

private:
    CompletionEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_COMPLETION_ENGINE_HPP
