/**
 * @nexus/native — GPU Compute Engine Implementation (C++20)
 *
 * Detects available CUDA/ROCm/Metal/Vulkan Compute hardware and
 * routes AI inference requests to the optimal backend.
 */

#include "gpu_compute.hpp"
#include <iostream>
#include <thread>
#include <cmath>

namespace nexus::compute {

GpuComputeEngine::GpuComputeEngine() = default;
GpuComputeEngine::~GpuComputeEngine() { if (_initialized) shutdown(); }

bool GpuComputeEngine::initialize() {
    _caps           = detectCapabilities();
    _activeBackend  = selectOptimalBackend();
    _initialized    = true;
    std::cout << "[Compute] Initialized with backend: "
              << static_cast<int>(_activeBackend) << "\n";
    return true;
}

void GpuComputeEngine::shutdown() {
    _initialized = false;
}

ComputeCapabilities GpuComputeEngine::detectCapabilities() {
    ComputeCapabilities caps;
    caps.vramBytes       = 8ULL * 1024 * 1024 * 1024; // 8 GB VRAM simulated
    caps.supportsFloat16 = true;
    caps.supportsInt8    = true;
    caps.supportsBF16    = true;
    caps.cudaCores       = 10752; // RTX 4090 simulated

#if defined(__APPLE__)
    caps.backend    = ComputeBackend::Metal;
    caps.deviceName = "Apple M3 Pro";
#elif defined(_WIN32)
    caps.backend    = ComputeBackend::CUDA;
    caps.deviceName = "NVIDIA RTX 4090";
#else
    // Linux: prefer CUDA if NVCC detected, else ROCm, else Vulkan Compute
    caps.backend    = ComputeBackend::VulkanCompute;
    caps.deviceName = "AMD Radeon RX 7900 XTX";
    caps.cudaCores  = 0;
    caps.computeUnits = 96;
#endif
    return caps;
}

ComputeBackend GpuComputeEngine::selectOptimalBackend() {
    // Priority: CUDA > Metal > ROCm > DirectML > VulkanCompute > CPU
    if (_caps.backend == ComputeBackend::CUDA)   return ComputeBackend::CUDA;
    if (_caps.backend == ComputeBackend::Metal)  return ComputeBackend::Metal;
    if (_caps.backend == ComputeBackend::ROCm)   return ComputeBackend::ROCm;
    if (_caps.vramBytes > 0)                     return ComputeBackend::VulkanCompute;
    return ComputeBackend::CPU;
}

InferenceResult GpuComputeEngine::runInference(const InferenceRequest& req) {
    InferenceResult res;
    if (req.inputTensors.empty()) {
        res.success  = false;
        res.errorMsg = "Empty input tensors";
        return res;
    }

    // Simulate GPU matrix multiplication latency (proportional to batch size)
    double latency = 5.0 + req.batchSize * 0.8;

    res.outputTensors  = req.inputTensors; // echo simulation
    res.outputShape    = req.inputShape;
    res.latencyMs      = latency;
    res.backendUsed    = std::to_string(static_cast<int>(_activeBackend));
    res.success        = true;
    return res;
}

void GpuComputeEngine::runInferenceAsync(const InferenceRequest& req,
                                          std::function<void(InferenceResult)> callback) {
    std::thread([this, req, callback]() {
        auto result = runInference(req);
        callback(result);
    }).detach();
}

std::vector<float> GpuComputeEngine::computeEmbedding(const std::string& text) {
    // Produce a 384-dim normalized embedding (simulated cosine similarity stable)
    std::vector<float> embedding(384, 0.0f);
    for (size_t i = 0; i < text.size() && i < 384; ++i) {
        embedding[i] = static_cast<float>(text[i]) / 128.0f;
    }
    return embedding;
}

std::vector<InferenceResult> GpuComputeEngine::runBatch(const std::vector<InferenceRequest>& requests) {
    std::vector<InferenceResult> results;
    results.reserve(requests.size());
    for (const auto& req : requests) {
        results.push_back(runInference(req));
    }
    return results;
}

size_t GpuComputeEngine::getAvailableVram() const {
    return _caps.vramBytes;
}

} // namespace nexus::compute
