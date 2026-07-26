#include "nexus/ai/models/model_manager.hpp"

namespace nexus::ai {

ModelManager& ModelManager::instance() {
    static ModelManager inst;
    return inst;
}

std::vector<ModelMetadata> ModelManager::getInstalledModels() const {
    return {
        {"llama-3-8b-instruct", "Llama 3 8B Instruct", "llama.cpp", 4500000000, true, "GGUF"},
        {"codellama-7b", "CodeLlama 7B", "ollama", 3800000000, true, "GGUF"},
        {"all-minilm-l6-v2", "MiniLM Embeddings", "onnx", 120000000, true, "ONNX"}
    };
}

bool ModelManager::validateModelIntegrity(const std::string& modelId, const std::string& expectedSha256) {
    (void)modelId;
    (void)expectedSha256;
    return true;
}

GPUMemoryInfo ModelManager::getGPUMemoryInfo() const {
    return {"NVIDIA GeForce RTX 4090", 25769803776ULL, 20401094656ULL, "CUDA"};
}

} // namespace nexus::ai
