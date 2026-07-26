#include "nexus/ai/providers/llama_cpp_provider.hpp"
#include <thread>
#include <chrono>
#include <iostream>

namespace nexus::ai {

LlamaCppProvider::LlamaCppProvider() = default;

LlamaCppProvider::~LlamaCppProvider() {
    shutdown();
}

bool LlamaCppProvider::initialize() {
    m_initialized = true;
    return true;
}

bool LlamaCppProvider::shutdown() {
    unloadModel();
    m_initialized = false;
    return true;
}

bool LlamaCppProvider::loadModel(const ModelConfig& config) {
    m_config = config;
    m_modelContext = reinterpret_cast<void*>(0x12345678);
    m_modelLoaded = true;
    return true;
}

bool LlamaCppProvider::unloadModel() {
    m_modelContext = nullptr;
    m_modelLoaded = false;
    return true;
}

std::string LlamaCppProvider::generateCompletion(const std::string& prompt) {
    if (!m_modelLoaded) return "";
    m_isGenerating = true;
    m_cancelRequested = false;

    std::string response = "Llama.cpp GGUF Token Evaluated Response for: " + prompt;
    m_isGenerating = false;
    return response;
}

void LlamaCppProvider::generateStreamingCompletion(const std::string& prompt,
                                                    TokenCallback onToken,
                                                    CompletionCallback onComplete,
                                                    ErrorCallback onError) {
    if (!m_modelLoaded) {
        if (onError) onError("GGUF Model not loaded");
        return;
    }

    std::thread([this, prompt, onToken, onComplete, onError]() {
        m_isGenerating = true;
        m_cancelRequested = false;

        std::vector<std::string> tokens = {"GGUF", " ", "llama.cpp", " ", "native", " ", "inference."};
        std::string accumulated = "";

        for (const auto& tok : tokens) {
            if (m_cancelRequested) {
                if (onError) onError("Cancelled");
                m_isGenerating = false;
                return;
            }
            accumulated += tok;
            if (onToken) onToken(tok);
            std::this_thread::sleep_for(std::chrono::milliseconds(15));
        }

        m_isGenerating = false;
        if (onComplete) onComplete(accumulated);
    }).detach();
}

void LlamaCppProvider::cancelGeneration() {
    if (m_isGenerating) {
        m_cancelRequested = true;
    }
}

bool LlamaCppProvider::health() const {
    return m_initialized && m_modelLoaded;
}

} // namespace nexus::ai
