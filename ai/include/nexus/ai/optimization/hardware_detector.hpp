#ifndef NEXUS_HARDWARE_DETECTOR_HPP
#define NEXUS_HARDWARE_DETECTOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct HardwareProfile {
    // CPU
    std::string cpuVendor;   // "Intel", "AMD", "Apple"
    std::string cpuArch;     // "x86_64", "arm64"
    size_t physicalCores{0};
    size_t logicalCores{0};
    std::vector<std::string> simdExtensions; // "AVX2", "AVX-512", "NEON"
    size_t ramGiB{0};

    // GPU
    std::string gpuVendor;   // "NVIDIA", "AMD", "Apple", "None"
    std::string gpuModel;
    size_t gpuVramGiB{0};
    std::string gpuBackend;  // "CUDA", "ROCm", "Metal", "Vulkan", "CPU"

    // System
    std::string os;
    bool isSSD{true};
};

class HardwareDetector {
public:
    static HardwareDetector& instance();

    HardwareProfile detect();

private:
    HardwareDetector() = default;
};

} // namespace nexus::ai

#endif // NEXUS_HARDWARE_DETECTOR_HPP
