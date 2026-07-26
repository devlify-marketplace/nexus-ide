#ifndef NEXUS_GPU_MANAGER_HPP
#define NEXUS_GPU_MANAGER_HPP

#include <string>

namespace nexus::ai {

struct GPUStats {
    std::string backend;    // "CUDA", "ROCm", "Metal", "CPU"
    double utilizationPct{0.0};
    size_t usedVramMiB{0};
    size_t totalVramMiB{0};
    double temperatureCelsius{0.0};
};

class GPUManager {
public:
    static GPUManager& instance();

    std::string selectOptimalBackend(const std::string& gpuVendor);
    GPUStats queryStats();
    bool offloadLayersToGPU(size_t layerCount);

private:
    GPUManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_GPU_MANAGER_HPP
