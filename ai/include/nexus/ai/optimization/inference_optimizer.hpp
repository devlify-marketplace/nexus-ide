#ifndef NEXUS_INFERENCE_OPTIMIZER_HPP
#define NEXUS_INFERENCE_OPTIMIZER_HPP

#include <string>

namespace nexus::ai {

enum class QuantizationLevel {
    FP32,
    FP16,
    INT8,
    INT4,
    GGUF_Q4_K_M,
    GGUF_Q5_K_M
};

enum class PowerMode {
    PERFORMANCE,
    BALANCED,
    POWER_SAVER
};

struct InferenceConfig {
    QuantizationLevel quantization{QuantizationLevel::INT8};
    size_t gpuLayers{0};
    size_t threadCount{4};
    size_t contextLength{4096};
    size_t batchSize{1};
    size_t kvCacheSizeMiB{512};
    PowerMode powerMode{PowerMode::BALANCED};
    bool useFlashAttention{false};
    bool enableMemoryMapping{true};
};

class InferenceOptimizer {
public:
    static InferenceOptimizer& instance();

    InferenceConfig autoTune(const std::string& modelName, size_t ramGiB,
                              size_t gpuVramGiB, size_t logicalCores);

private:
    InferenceOptimizer() = default;
};

} // namespace nexus::ai

#endif // NEXUS_INFERENCE_OPTIMIZER_HPP
