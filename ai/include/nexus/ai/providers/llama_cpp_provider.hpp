#ifndef NEXUS_LLAMA_CPP_PROVIDER_HPP
#define NEXUS_LLAMA_CPP_PROVIDER_HPP

#include "nexus/ai/providers/ai_provider.hpp"

namespace nexus::ai {

class LlamaCppProvider : public AIProvider {
public:
    LlamaCppProvider();
    ~LlamaCppProvider() override;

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
    std::string getName() const override { return "LlamaCppProvider"; }

private:
    ModelConfig m_config;
    std::atomic<bool> m_isGenerating{false};
    std::atomic<bool> m_cancelRequested{false};
    bool m_initialized{false};
    bool m_modelLoaded{false};
    void* m_modelContext{nullptr};
};

} // namespace nexus::ai

#endif // NEXUS_LLAMA_CPP_PROVIDER_HPP
