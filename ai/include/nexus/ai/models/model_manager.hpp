#ifndef NEXUS_MODEL_MANAGER_HPP
#define NEXUS_MODEL_MANAGER_HPP

#include <string>
#include <vector>
#include <cstdint>

namespace nexus::ai {

struct ModelMetadata {
    std::string modelId;
    std::string name;
    std::string providerId;
    size_t parameterCountBytes{0};
    bool isDownloaded{true};
    std::string format; // "GGUF", "ONNX", "CLOUD"
};

struct GPUMemoryInfo {
    std::string deviceName;
    uint64_t totalVRAMBytes{0};
    uint64_t freeVRAMBytes{0};
    std::string backend; // "CUDA", "ROCm", "Vulkan", "Metal", "CPU"
};

class ModelManager {
public:
    static ModelManager& instance();

    std::vector<ModelMetadata> getInstalledModels() const;
    bool validateModelIntegrity(const std::string& modelId, const std::string& expectedSha256);
    GPUMemoryInfo getGPUMemoryInfo() const;

private:
    ModelManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_MODEL_MANAGER_HPP
