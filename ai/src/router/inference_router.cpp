#include "nexus/ai/router/inference_router.hpp"

namespace nexus::ai {

InferenceRouter& InferenceRouter::instance() {
    static InferenceRouter inst;
    return inst;
}

void InferenceRouter::setExecutionMode(ExecutionMode mode) {
    m_mode = mode;
}

ExecutionMode InferenceRouter::getExecutionMode() const {
    return m_mode;
}

std::string InferenceRouter::routeAndGenerate(const std::string& prompt, const std::string& preferredProviderId) {
    std::string providerId = preferredProviderId;
    if (providerId.empty()) {
        if (m_mode == ExecutionMode::CLOUD_ONLY) {
            providerId = "openai";
        } else {
            providerId = "ollama";
        }
    }

    auto provider = ProviderRegistry::instance().getProvider(providerId);
    if (!provider) {
        provider = ProviderRegistry::instance().getProvider("ollama");
    }

    if (provider) {
        provider->loadModel({});
        return provider->generateCompletion(prompt);
    }

    return "No available AI provider for route execution.";
}

} // namespace nexus::ai
