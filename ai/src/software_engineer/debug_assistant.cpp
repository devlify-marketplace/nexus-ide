#include "nexus/ai/software_engineer/debug_assistant.hpp"

namespace nexus::ai {

DebugAssistant& DebugAssistant::instance() {
    static DebugAssistant inst;
    return inst;
}

DebugReport DebugAssistant::analyzeCompilerError(const std::string& buildLog) {
    (void)buildLog;
    DebugReport rep;
    rep.rootCause = "Missing template type deduction parameter in C++20 range expression";
    rep.suggestedFix = "Explicitly specify template type parameter std::vector<int>";
    rep.patchDiff = "--- a/src/main.cpp\n+++ b/src/main.cpp\n- auto r = std::views::filter(vec);\n+ auto r = std::views::filter<std::vector<int>>(vec);";
    rep.requiresApproval = true;
    return rep;
}

DebugReport DebugAssistant::analyzeStackTrace(const std::string& stackTrace) {
    (void)stackTrace;
    DebugReport rep;
    rep.rootCause = "Null pointer dereference at line 42";
    rep.suggestedFix = "Add null check guard before calling method";
    rep.patchDiff = "+ if (ptr != nullptr) ptr->doAction();";
    rep.requiresApproval = true;
    return rep;
}

} // namespace nexus::ai
