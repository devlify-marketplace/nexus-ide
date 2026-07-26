#ifndef NEXUS_AI_PLATFORM_HPP
#define NEXUS_AI_PLATFORM_HPP

#include <string>
#include <vector>
#include <memory>
#include "nexus/ai/providers/ai_provider.hpp"

namespace nexus::ai {

class AIRuntimeManager {
public:
    static AIRuntimeManager& instance();

    bool initialize();
    bool shutdown();
    bool setProvider(std::unique_ptr<AIProvider> provider);

    bool loadModel(const ModelConfig& config);
    bool unloadModel();
    bool reloadModel(const ModelConfig& config);

    std::string generateCompletion(const std::string& prompt);
    void generateStreamingCompletion(const std::string& prompt,
                                     TokenCallback onToken,
                                     CompletionCallback onComplete,
                                     ErrorCallback onError);
    void cancelGeneration();
    bool health() const;

private:
    AIRuntimeManager();
    std::unique_ptr<AIProvider> m_activeProvider;
};

class VoiceAssistant {
public:
    static VoiceAssistant& instance();
    std::string transcribeAudio(const std::vector<uint8_t>& audioPcm);
    std::vector<uint8_t> synthesizeSpeech(const std::string& text);
private:
    VoiceAssistant() = default;
};

class AIAgentSwarm {
public:
    static AIAgentSwarm& instance();
    std::string dispatchTask(const std::string& agentRole, const std::string& taskDescription);
private:
    AIAgentSwarm() = default;
};

class RAGEngine {
public:
    void indexWorkspace(const std::string& workspacePath);
};

} // namespace nexus::ai

#endif // NEXUS_AI_PLATFORM_HPP
