/**
 * @nexus/native — GPU Compute Engine (C++20)
 *
 * Routes AI inference and compute workloads across CUDA, ROCm,
 * DirectML, Vulkan Compute, and ONNX Runtime GPU backends.
 */

#pragma once

#include <string>
#include <vector>
#include <functional>
#include <cstdint>

namespace nexus::compute {

enum class ComputeBackend {
    CUDA,
    ROCm,
    DirectML,
    VulkanCompute,
    Metal,
    CPU,  // Software fallback
};

struct ComputeCapabilities {
    ComputeBackend backend;
    std::string    deviceName;
    size_t         vramBytes;
    int            cudaCores;       // NVIDIA
    int            computeUnits;    // AMD
    bool           supportsFloat16;
    bool           supportsInt8;
    bool           supportsBF16;
};

struct InferenceRequest {
    std::string              modelId;
    std::vector<float>       inputTensors;
    std::vector<int>         inputShape;
    int                      batchSize;
    bool                     stream;           // token streaming
};

struct InferenceResult {
    std::vector<float>       outputTensors;
    std::vector<int>         outputShape;
    double                   latencyMs;
    std::string              backendUsed;
    bool                     success;
    std::string              errorMsg;
};

class GpuComputeEngine {
public:
    GpuComputeEngine();
    ~GpuComputeEngine();

    bool                     initialize();
    void                     shutdown();

    ComputeCapabilities      detectCapabilities();
    ComputeBackend           selectOptimalBackend();

    InferenceResult          runInference(const InferenceRequest& req);
    void                     runInferenceAsync(const InferenceRequest& req,
                                               std::function<void(InferenceResult)> callback);

    // Embedding acceleration
    std::vector<float>       computeEmbedding(const std::string& text);

    // Batch processing
    std::vector<InferenceResult> runBatch(const std::vector<InferenceRequest>& requests);

    size_t                   getAvailableVram() const;
    ComputeCapabilities      getActiveCapabilities() const { return _caps; }

private:
    bool                 _initialized = false;
    ComputeCapabilities  _caps        = {};
    ComputeBackend       _activeBackend = ComputeBackend::CPU;
};

} // namespace nexus::compute
