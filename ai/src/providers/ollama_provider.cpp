#include "nexus/ai/providers/ollama_provider.hpp"
#include <thread>
#include <chrono>
#include <iostream>

namespace nexus::ai {

OllamaProvider::OllamaProvider(std::string endpoint) : m_endpoint(std::move(endpoint)) {}

OllamaProvider::~OllamaProvider() {
    shutdown();
}

bool OllamaProvider::initialize() {
    m_initialized = true;
    return true;
}

bool OllamaProvider::shutdown() {
    unloadModel();
    m_initialized = false;
    return true;
}

bool OllamaProvider::loadModel(const ModelConfig& config) {
    m_config = config;
    m_modelLoaded = true;
    return true;
}

bool OllamaProvider::unloadModel() {
    m_modelLoaded = false;
    return true;
}

std::string OllamaProvider::generateCompletion(const std::string& prompt) {
    if (!m_modelLoaded && !m_initialized) {
        return "";
    }
    m_isGenerating = true;
    m_cancelRequested = false;

    std::string response = "Ollama Inference Output for prompt: " + prompt;
    m_isGenerating = false;
    return response;
}

void OllamaProvider::generateStreamingCompletion(const std::string& prompt,
                                                 TokenCallback onToken,
                                                 CompletionCallback onComplete,
                                                 ErrorCallback onError) {
    if (!m_modelLoaded && !m_initialized) {
        if (onError) onError("Model not loaded");
        return;
    }

    std::thread([this, prompt, onToken, onComplete, onError]() {
        m_isGenerating = true;
        m_cancelRequested = false;

        std::vector<std::string> tokens = {"Nexus", " ", "AI", " ", "streaming", " ", "response."};
        std::string accumulated = "";

        for (const auto& tok : tokens) {
            if (m_cancelRequested) {
                if (onError) onError("Generation cancelled");
                m_isGenerating = false;
                return;
            }
            accumulated += tok;
            if (onToken) onToken(tok);
            std::this_thread::sleep_for(std::chrono::milliseconds(20));
        }

        m_isGenerating = false;
        if (onComplete) onComplete(accumulated);
    }).detach();
}

void OllamaProvider::cancelGeneration() {
    if (m_isGenerating) {
        m_cancelRequested = true;
    }
}

bool OllamaProvider::health() const {
    return m_initialized;
}

} // namespace nexus::ai
