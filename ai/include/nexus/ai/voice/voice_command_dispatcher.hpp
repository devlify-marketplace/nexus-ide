#ifndef NEXUS_VOICE_COMMAND_DISPATCHER_HPP
#define NEXUS_VOICE_COMMAND_DISPATCHER_HPP

#include <string>

namespace nexus::ai {

struct VoiceCommandResult {
    bool recognized{false};
    std::string commandType;
    std::string target;
    std::string executionSummary;
};

class VoiceCommandDispatcher {
public:
    static VoiceCommandDispatcher& instance();

    VoiceCommandResult dispatchVoiceQuery(const std::string& transcript);

private:
    VoiceCommandDispatcher() = default;
};

} // namespace nexus::ai

#endif // NEXUS_VOICE_COMMAND_DISPATCHER_HPP
