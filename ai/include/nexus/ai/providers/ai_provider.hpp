#ifndef NEXUS_AI_PROVIDER_HPP
#define NEXUS_AI_PROVIDER_HPP

#include <string>
#include <vector>
#include <functional>
#include <memory>
#include <atomic>

namespace nexus::ai {

struct ModelConfig {
    std::string modelPath;
    int contextLength{4096};
    int gpuLayers{0};
    int cpuThreads{4};
    float temperature{0.7f};
    float topP{0.9f};
    int topK{40};
    float repeatPenalty{1.1f};
    int maxTokens{2048};
    int seed{-1};
    std::vector<std::string> stopSequences;
};

using TokenCallback = std::function<void(const std::string& token)>;
using CompletionCallback = std::function<void(const std::string& fullText)>;
using ErrorCallback = std::function<void(const std::string& error)>;

class AIProvider {
public:
    virtual ~AIProvider() = default;
    virtual bool initialize() = 0;
    virtual bool shutdown() = 0;
    virtual bool loadModel(const ModelConfig& config) = 0;
    virtual bool unloadModel() = 0;
    virtual std::string generateCompletion(const std::string& prompt) = 0;
    virtual void generateStreamingCompletion(const std::string& prompt,
                                             TokenCallback onToken,
                                             CompletionCallback onComplete,
                                             ErrorCallback onError) = 0;
    virtual void cancelGeneration() = 0;
    virtual bool health() const = 0;
    virtual std::string getName() const = 0;
};

} // namespace nexus::ai

#endif // NEXUS_AI_PROVIDER_HPP
