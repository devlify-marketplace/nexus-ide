#ifndef NEXUS_SELF_HEALING_BUILD_INTERCEPTOR_HPP
#define NEXUS_SELF_HEALING_BUILD_INTERCEPTOR_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::self_healing {

struct CompilerDiagnosticError {
    std::string filePath;
    size_t line{0};
    size_t column{0};
    std::string errorCode;
    std::string errorMessage;
    std::string rawStderrLine;
};

struct HealingPatch {
    std::string patchId;
    std::string targetFilePath;
    size_t targetLine{0};
    std::string originalContent;
    std::string replacementContent;
    double confidenceScore{0.95};
    bool isApplied{false};
};

class SelfHealingInterceptor {
public:
    SelfHealingInterceptor();
    ~SelfHealingInterceptor();

    std::vector<CompilerDiagnosticError> parseStderrLogs(const std::string& buildStderr);
    HealingPatch generateHealingPatch(const CompilerDiagnosticError& error);
    bool applyPatchToWorkspace(const HealingPatch& patch);

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::self_healing

#endif // NEXUS_SELF_HEALING_BUILD_INTERCEPTOR_HPP
