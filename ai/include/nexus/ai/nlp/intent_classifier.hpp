#ifndef NEXUS_INTENT_CLASSIFIER_HPP
#define NEXUS_INTENT_CLASSIFIER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

enum class IntentType {
    CREATE_PROJECT,
    OPEN_FILE,
    BUILD_PROJECT,
    RUN_TESTS,
    DEBUG_CRASH,
    GIT_COMMIT,
    DEPLOY_STAGING,
    EXPLAIN_CODE,
    REFACTOR_SYMBOL,
    UNKNOWN
};

struct ClassifiedIntent {
    IntentType type{IntentType::UNKNOWN};
    std::string actionName;
    std::string targetEntity;
    double confidenceScore{0.0};
};

class IntentClassifier {
public:
    static IntentClassifier& instance();

    ClassifiedIntent classifyPrompt(const std::string& userPrompt);

private:
    IntentClassifier() = default;
};

} // namespace nexus::ai

#endif // NEXUS_INTENT_CLASSIFIER_HPP
