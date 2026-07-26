#include "nexus/ai/nlp/intent_classifier.hpp"

namespace nexus::ai {

IntentClassifier& IntentClassifier::instance() {
    static IntentClassifier inst;
    return inst;
}

ClassifiedIntent IntentClassifier::classifyPrompt(const std::string& userPrompt) {
    ClassifiedIntent res;
    if (userPrompt.find("build") != std::string::npos || userPrompt.find("Build") != std::string::npos) {
        res.type = IntentType::BUILD_PROJECT;
        res.actionName = "Build";
        res.confidenceScore = 0.95;
    } else if (userPrompt.find("commit") != std::string::npos || userPrompt.find("Commit") != std::string::npos) {
        res.type = IntentType::GIT_COMMIT;
        res.actionName = "GitCommit";
        res.confidenceScore = 0.98;
    } else if (userPrompt.find("test") != std::string::npos || userPrompt.find("tests") != std::string::npos) {
        res.type = IntentType::RUN_TESTS;
        res.actionName = "RunTests";
        res.confidenceScore = 0.92;
    } else if (userPrompt.find("debug") != std::string::npos || userPrompt.find("crash") != std::string::npos) {
        res.type = IntentType::DEBUG_CRASH;
        res.actionName = "DebugCrash";
        res.confidenceScore = 0.89;
    } else {
        res.type = IntentType::EXPLAIN_CODE;
        res.actionName = "Explain";
        res.confidenceScore = 0.80;
    }
    return res;
}

} // namespace nexus::ai
