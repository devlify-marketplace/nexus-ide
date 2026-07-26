#include "nexus/ai/nlp/intent_engine.hpp"

namespace nexus::ai {

IntentEngine& IntentEngine::instance() {
    static IntentEngine inst;
    return inst;
}

ExtractedParameters IntentEngine::parseUserCommand(const std::string& input) {
    ExtractedParameters params;
    params.intent = IntentClassifier::instance().classifyPrompt(input);
    params.parameters["raw_input"] = input;
    params.isAmbiguous = false;
    return params;
}

} // namespace nexus::ai
