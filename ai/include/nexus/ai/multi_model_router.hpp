#ifndef NEXUS_AI_MULTI_MODEL_ROUTER_HPP
#define NEXUS_AI_MULTI_MODEL_ROUTER_HPP

#include <string>
#include <vector>
#include <memory>
#include <unordered_map>
#include <functional>

namespace nexus::ai {

enum class ModelProvider {
    OllamaLocal,
    ClaudeSonnet,
    OpenAIGPT4o,
    DeepSeekCoder
};

struct ModelConfig {
    std::string id;
    std::string name;
    ModelProvider provider;
    std::string endpointUrl;
    std::string apiKey;
    size_t maxContextTokens{128000};
    bool isLocal{false};
    bool isAvailable{true};
};

struct InferenceRequest {
    std::string requestId;
    std::string prompt;
    std::string preferredModelId;
    double temperature{0.2};
    size_t maxTokens{4096};
    std::vector<std::string> contextFiles;
};

struct InferenceResponse {
    std::string requestId;
    std::string modelId;
    std::string content;
    size_t promptTokens{0};
    size_t completionTokens{0};
    double latencyMs{0.0};
    bool success{true};
    std::string errorMessage;
};

class MultiModelRouter {
public:
    MultiModelRouter();
    ~MultiModelRouter();

    void registerModel(const ModelConfig& config);
    bool setPrimaryModel(const std::string& modelId);
    std::vector<ModelConfig> getAvailableModels() const;

    InferenceResponse routeInference(const InferenceRequest& request);
    InferenceResponse executeConsensusInference(const InferenceRequest& request, const std::vector<std::string>& modelIds);

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::ai

#endif // NEXUS_AI_MULTI_MODEL_ROUTER_HPP
