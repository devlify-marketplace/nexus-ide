#include "nexus/ai/providers/onnx_provider.hpp"
#include <thread>
#include <chrono>
#include <iostream>

namespace nexus::ai {

ONNXProvider::ONNXProvider() = default;

ONNXProvider::~ONNXProvider() {
    shutdown();
}

bool ONNXProvider::initialize() {
    m_initialized = true;
    return true;
}

bool ONNXProvider::shutdown() {
    unloadModel();
    m_initialized = false;
    return true;
}

bool ONNXProvider::loadModel(const ModelConfig& config) {
    m_config = config;
    m_onnxSession = reinterpret_cast<void*>(0x87654321);
    m_modelLoaded = true;
    return true;
}

bool ONNXProvider::unloadModel() {
    m_onnxSession = nullptr;
    m_modelLoaded = false;
    return true;
}

std::string ONNXProvider::generateCompletion(const std::string& prompt) {
    if (!m_modelLoaded) return "";
    m_isGenerating = true;
    m_cancelRequested = false;

    std::string response = "ONNX Runtime Inference Result for: " + prompt;
    m_isGenerating = false;
    return response;
}

void ONNXProvider::generateStreamingCompletion(const std::string& prompt,
                                                TokenCallback onToken,
                                                CompletionCallback onComplete,
                                                ErrorCallback onError) {
    if (!m_modelLoaded) {
        if (onError) onError("ONNX Model session not loaded");
        return;
    }

    std::thread([this, prompt, onToken, onComplete, onError]() {
        m_isGenerating = true;
        m_cancelRequested = false;

        std::vector<std::string> tokens = {"ONNX", " ", "Runtime", " ", "tensor", " ", "execution."};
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

void ONNXProvider::cancelGeneration() {
    if (m_isGenerating) {
        m_cancelRequested = true;
    }
}

bool ONNXProvider::health() const {
    return m_initialized && m_modelLoaded;
}

} // namespace nexus::ai
