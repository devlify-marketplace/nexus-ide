#include "nexus/ai/optimization/inference_optimizer.hpp"

namespace nexus::ai {

InferenceOptimizer& InferenceOptimizer::instance() {
    static InferenceOptimizer inst;
    return inst;
}

InferenceConfig InferenceOptimizer::autoTune(const std::string& modelName,
                                               size_t ramGiB,
                                               size_t gpuVramGiB,
                                               size_t logicalCores) {
    (void)modelName;
    InferenceConfig cfg;

    // Thread count: leave 2 cores for UI/OS
    cfg.threadCount = (logicalCores > 4) ? logicalCores - 2 : logicalCores;

    // Quantization strategy based on available VRAM
    if (gpuVramGiB >= 24) {
        cfg.quantization = QuantizationLevel::FP16;
        cfg.gpuLayers = 40;
        cfg.useFlashAttention = true;
    } else if (gpuVramGiB >= 8) {
        cfg.quantization = QuantizationLevel::GGUF_Q4_K_M;
        cfg.gpuLayers = 28;
    } else {
        cfg.quantization = QuantizationLevel::INT4;
        cfg.gpuLayers = 0; // CPU-only
    }

    // Context length based on available RAM
    cfg.contextLength = (ramGiB >= 32) ? 8192 : 4096;

    // Batch size: larger is better for throughput if VRAM allows
    cfg.batchSize = (gpuVramGiB >= 16) ? 8 : 1;

    // KV cache: 1/8 of VRAM in MiB
    cfg.kvCacheSizeMiB = (gpuVramGiB > 0) ? (gpuVramGiB * 1024 / 8) : 512;

    cfg.powerMode = PowerMode::BALANCED;
    cfg.enableMemoryMapping = true;

    return cfg;
}

} // namespace nexus::ai
