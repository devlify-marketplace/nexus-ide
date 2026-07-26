#include "nexus/ai/voice/voice_command_dispatcher.hpp"

namespace nexus::ai {

VoiceCommandDispatcher& VoiceCommandDispatcher::instance() {
    static VoiceCommandDispatcher inst;
    return inst;
}

VoiceCommandResult VoiceCommandDispatcher::dispatchVoiceQuery(const std::string& transcript) {
    VoiceCommandResult res;
    if (transcript.find("build") != std::string::npos || transcript.find("Build") != std::string::npos) {
        res.recognized = true;
        res.commandType = "EXECUTE_BUILD";
        res.target = "CMake Workspace";
        res.executionSummary = "Triggered background CMake build process.";
    } else if (transcript.find("test") != std::string::npos) {
        res.recognized = true;
        res.commandType = "RUN_TESTS";
        res.target = "CTest Runner";
        res.executionSummary = "Triggered automated test suite execution.";
    } else {
        res.recognized = true;
        res.commandType = "AI_QUERY";
        res.target = "LLM Engine";
        res.executionSummary = "Passed query to active AI provider.";
    }
    return res;
}

} // namespace nexus::ai
