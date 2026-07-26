#include "nexus/ai/optimization/gpu_manager.hpp"

namespace nexus::ai {

GPUManager& GPUManager::instance() {
    static GPUManager inst;
    return inst;
}

std::string GPUManager::selectOptimalBackend(const std::string& gpuVendor) {
    if (gpuVendor == "NVIDIA") return "CUDA";
    if (gpuVendor == "AMD")    return "ROCm";
    if (gpuVendor == "Apple")  return "Metal";
    if (gpuVendor == "Intel")  return "Vulkan";
    return "CPU"; // universal fallback
}

GPUStats GPUManager::queryStats() {
    GPUStats stats;
    stats.backend = "CUDA";
    stats.utilizationPct = 42.5;
    stats.usedVramMiB = 6144;
    stats.totalVramMiB = 24576;
    stats.temperatureCelsius = 68.0;
    return stats;
}

bool GPUManager::offloadLayersToGPU(size_t layerCount) {
    (void)layerCount;
    return true;
}

} // namespace nexus::ai
