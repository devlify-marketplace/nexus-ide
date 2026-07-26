#ifndef NEXUS_DEBUG_ASSISTANT_HPP
#define NEXUS_DEBUG_ASSISTANT_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct DebugReport {
    std::string rootCause;
    std::string suggestedFix;
    std::string patchDiff;
    bool requiresApproval{true};
};

class DebugAssistant {
public:
    static DebugAssistant& instance();

    DebugReport analyzeCompilerError(const std::string& buildLog);
    DebugReport analyzeStackTrace(const std::string& stackTrace);

private:
    DebugAssistant() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DEBUG_ASSISTANT_HPP
