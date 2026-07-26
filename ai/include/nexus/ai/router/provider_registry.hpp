#ifndef NEXUS_PROVIDER_REGISTRY_HPP
#define NEXUS_PROVIDER_REGISTRY_HPP

#include <string>
#include <vector>
#include <memory>
#include <unordered_map>
#include "nexus/ai/providers/ai_provider.hpp"

namespace nexus::ai {

enum class ProviderType {
    LOCAL_LLAMA_CPP,
    LOCAL_OLLAMA,
    LOCAL_ONNX,
    CLOUD_OPENAI,
    CLOUD_ANTHROPIC,
    CLOUD_GEMINI,
    CLOUD_OPENROUTER,
    CUSTOM
};

struct ProviderDescriptor {
    std::string id;
    std::string name;
    ProviderType type;
    bool isLocal{true};
    bool isHealthy{true};
};

class ProviderRegistry {
public:
    static ProviderRegistry& instance();

    void registerProvider(const ProviderDescriptor& desc, std::unique_ptr<AIProvider> provider);
    AIProvider* getProvider(const std::string& providerId);
    std::vector<ProviderDescriptor> getAvailableProviders() const;
    bool setApiKey(const std::string& providerId, const std::string& apiKey);

private:
    ProviderRegistry();
    std::unordered_map<std::string, ProviderDescriptor> m_descriptors;
    std::unordered_map<std::string, std::unique_ptr<AIProvider>> m_providers;
    std::unordered_map<std::string, std::string> m_apiKeys;
};

} // namespace nexus::ai

#endif // NEXUS_PROVIDER_REGISTRY_HPP
