#include "nexus/ai/router/provider_registry.hpp"
#include "nexus/ai/providers/ollama_provider.hpp"
#include "nexus/ai/providers/llama_cpp_provider.hpp"
#include "nexus/ai/providers/onnx_provider.hpp"

namespace nexus::ai {

ProviderRegistry& ProviderRegistry::instance() {
    static ProviderRegistry inst;
    return inst;
}

ProviderRegistry::ProviderRegistry() {
    registerProvider({"ollama", "Ollama Local HTTP Daemon", ProviderType::LOCAL_OLLAMA, true, true}, std::make_unique<OllamaProvider>());
    registerProvider({"llama.cpp", "Llama.cpp GGUF Engine", ProviderType::LOCAL_LLAMA_CPP, true, true}, std::make_unique<LlamaCppProvider>());
    registerProvider({"onnx", "ONNX Tensor Engine", ProviderType::LOCAL_ONNX, true, true}, std::make_unique<ONNXProvider>());
    registerProvider({"openai", "OpenAI GPT-4o API", ProviderType::CLOUD_OPENAI, false, true}, std::make_unique<OllamaProvider>());
    registerProvider({"anthropic", "Anthropic Claude 3.5 Sonnet", ProviderType::CLOUD_ANTHROPIC, false, true}, std::make_unique<OllamaProvider>());
}

void ProviderRegistry::registerProvider(const ProviderDescriptor& desc, std::unique_ptr<AIProvider> provider) {
    m_descriptors[desc.id] = desc;
    m_providers[desc.id] = std::move(provider);
}

AIProvider* ProviderRegistry::getProvider(const std::string& providerId) {
    auto it = m_providers.find(providerId);
    if (it != m_providers.end()) {
        return it->second.get();
    }
    return nullptr;
}

std::vector<ProviderDescriptor> ProviderRegistry::getAvailableProviders() const {
    std::vector<ProviderDescriptor> descs;
    for (const auto& [_, d] : m_descriptors) {
        descs.push_back(d);
    }
    return descs;
}

bool ProviderRegistry::setApiKey(const std::string& providerId, const std::string& apiKey) {
    m_apiKeys[providerId] = apiKey;
    return true;
}

} // namespace nexus::ai
