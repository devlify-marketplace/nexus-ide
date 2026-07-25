/**
 * @nexus/native — ONNX/Local LLM Inference Engine (C++20)
 *
 * Provides a unified inference interface for ONNX Runtime GPU,
 * llama.cpp, whisper.cpp, and local model acceleration.
 */

#pragma once

#include <string>
#include <vector>
#include <unordered_map>
#include <functional>

namespace nexus::compute {

struct ModelDescriptor {
    std::string id;
    std::string path;          // Path to model weights
    std::string format;        // "onnx" | "gguf" | "safetensors"
    size_t      memorySizeBytes;
    bool        supportsStreaming;
    bool        loaded;
};

struct TokenStreamChunk {
    std::string token;
    bool        isEnd;
    double      latencyMs;
};

class InferenceEngine {
public:
    InferenceEngine();
    ~InferenceEngine();

    bool loadModel(const ModelDescriptor& desc);
    void unloadModel(const std::string& modelId);
    bool isLoaded(const std::string& modelId) const;

    // Synchronous full completion
    std::string  generate(const std::string& modelId,
                          const std::string& prompt,
                          int maxTokens = 512);

    // Token-by-token streaming
    void         streamGenerate(const std::string& modelId,
                                const std::string& prompt,
                                int maxTokens,
                                std::function<void(TokenStreamChunk)> onToken);

    // Embedding generation
    std::vector<float> embed(const std::string& modelId, const std::string& text);

    size_t       loadedModelCount() const { return _models.size(); }

private:
    std::unordered_map<std::string, ModelDescriptor> _models;
};

} // namespace nexus::compute
