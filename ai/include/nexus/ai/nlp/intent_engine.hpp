#ifndef NEXUS_INTENT_ENGINE_HPP
#define NEXUS_INTENT_ENGINE_HPP

#include <string>
#include <unordered_map>
#include "nexus/ai/nlp/intent_classifier.hpp"

namespace nexus::ai {

struct ExtractedParameters {
    ClassifiedIntent intent;
    std::unordered_map<std::string, std::string> parameters;
    bool isAmbiguous{false};
};

class IntentEngine {
public:
    static IntentEngine& instance();

    ExtractedParameters parseUserCommand(const std::string& input);

private:
    IntentEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_INTENT_ENGINE_HPP
