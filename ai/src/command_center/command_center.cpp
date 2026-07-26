#include "nexus/ai/command_center/command_center.hpp"
#include "nexus/ai/nlp/intent_engine.hpp"

namespace nexus::ai {

CommandCenter& CommandCenter::instance() {
    static CommandCenter inst;
    return inst;
}

ExecutionRouteResult CommandCenter::processNaturalLanguageInput(const std::string& input) {
    auto params = IntentEngine::instance().parseUserCommand(input);
    return CommandRouter::instance().routeCommand(params);
}

} // namespace nexus::ai
