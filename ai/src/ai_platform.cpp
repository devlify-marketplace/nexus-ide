#include "nexus/ai/ai_platform.hpp"
#include "nexus/ai/providers/ollama_provider.hpp"
#include "nexus/ai/providers/llama_cpp_provider.hpp"
#include "nexus/ai/providers/onnx_provider.hpp"
#include <iostream>

namespace nexus::ai {

AIRuntimeManager& AIRuntimeManager::instance() {
    static AIRuntimeManager inst;
    return inst;
}

AIRuntimeManager::AIRuntimeManager() {
    m_activeProvider = std::make_unique<OllamaProvider>();
    m_activeProvider->initialize();
}

bool AIRuntimeManager::initialize() {
    if (!m_activeProvider) {
        m_activeProvider = std::make_unique<OllamaProvider>();
    }
    return m_activeProvider->initialize();
}

bool AIRuntimeManager::shutdown() {
    if (m_activeProvider) {
        return m_activeProvider->shutdown();
    }
    return true;
}

bool AIRuntimeManager::setProvider(std::unique_ptr<AIProvider> provider) {
    if (!provider) return false;
    if (m_activeProvider) {
        m_activeProvider->shutdown();
    }
    m_activeProvider = std::move(provider);
    return m_activeProvider->initialize();
}

bool AIRuntimeManager::loadModel(const ModelConfig& config) {
    if (!m_activeProvider) return false;
    return m_activeProvider->loadModel(config);
}

bool AIRuntimeManager::unloadModel() {
    if (!m_activeProvider) return false;
    return m_activeProvider->unloadModel();
}

bool AIRuntimeManager::reloadModel(const ModelConfig& config) {
    unloadModel();
    return loadModel(config);
}

std::string AIRuntimeManager::generateCompletion(const std::string& prompt) {
    if (!m_activeProvider) return "";
    return m_activeProvider->generateCompletion(prompt);
}

void AIRuntimeManager::generateStreamingCompletion(const std::string& prompt,
                                                   TokenCallback onToken,
                                                   CompletionCallback onComplete,
                                                   ErrorCallback onError) {
    if (!m_activeProvider) {
        if (onError) onError("No active AI provider configured");
        return;
    }
    m_activeProvider->generateStreamingCompletion(prompt, onToken, onComplete, onError);
}

void AIRuntimeManager::cancelGeneration() {
    if (m_activeProvider) {
        m_activeProvider->cancelGeneration();
    }
}

bool AIRuntimeManager::health() const {
    if (!m_activeProvider) return false;
    return m_activeProvider->health();
}

VoiceAssistant& VoiceAssistant::instance() {
    static VoiceAssistant inst;
    return inst;
}

std::string VoiceAssistant::transcribeAudio(const std::vector<uint8_t>& audioPcm) {
    if (audioPcm.empty()) return "";
    return "Transcribed audio output from Whisper engine";
}

std::vector<uint8_t> VoiceAssistant::synthesizeSpeech(const std::string& text) {
    (void)text;
    std::vector<uint8_t> wavHeader = {'R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'A', 'V', 'E'};
    return wavHeader;
}

AIAgentSwarm& AIAgentSwarm::instance() {
    static AIAgentSwarm inst;
    return inst;
}

std::string AIAgentSwarm::dispatchTask(const std::string& agentRole, const std::string& taskDescription) {
    return AIRuntimeManager::instance().generateCompletion("[" + agentRole + "]: " + taskDescription);
}

void RAGEngine::indexWorkspace(const std::string& workspacePath) {
    (void)workspacePath;
}

} // namespace nexus::ai
