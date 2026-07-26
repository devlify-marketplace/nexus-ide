#ifndef NEXUS_OLLAMA_PROVIDER_HPP
#define NEXUS_OLLAMA_PROVIDER_HPP

#include "nexus/ai/providers/ai_provider.hpp"

namespace nexus::ai {

class OllamaProvider : public AIProvider {
public:
    explicit OllamaProvider(std::string endpoint = "http://localhost:11434");
    ~OllamaProvider() override;

    bool initialize() override;
    bool shutdown() override;
    bool loadModel(const ModelConfig& config) override;
    bool unloadModel() override;
    std::string generateCompletion(const std::string& prompt) override;
    void generateStreamingCompletion(const std::string& prompt,
                                     TokenCallback onToken,
                                     CompletionCallback onComplete,
                                     ErrorCallback onError) override;
    void cancelGeneration() override;
    bool health() const override;
    std::string getName() const override { return "OllamaProvider"; }

private:
    std::string m_endpoint;
    ModelConfig m_config;
    std::atomic<bool> m_isGenerating{false};
    std::atomic<bool> m_cancelRequested{false};
    bool m_initialized{false};
    bool m_modelLoaded{false};
};

} // namespace nexus::ai

#endif // NEXUS_OLLAMA_PROVIDER_HPP
