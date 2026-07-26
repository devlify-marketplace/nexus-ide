#include <iostream>
#include <cassert>
#include "nexus/ai/optimization/optimization_manager.hpp"
#include "nexus/ai/optimization/hardware_detector.hpp"
#include "nexus/ai/optimization/inference_optimizer.hpp"
#include "nexus/ai/optimization/gpu_manager.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 172: Local AI Optimization Platform Test Suite ===" << std::endl;

    // 1. Hardware Auto-Detection
    std::cout << "[1/5] Testing Hardware Auto-Detection (CPU/GPU/RAM)..." << std::endl;
    auto hw = HardwareDetector::instance().detect();
    assert(hw.logicalCores > 0);
    assert(hw.physicalCores > 0);
    assert(!hw.cpuArch.empty());
    assert(!hw.os.empty());
    assert(!hw.simdExtensions.empty());
    assert(hw.ramGiB > 0);
    std::cout << " -> Hardware Detector OK! (" << hw.logicalCores
              << " cores, " << hw.cpuArch << ", " << hw.os << ")" << std::endl;

    // 2. GPU Backend Selection
    std::cout << "[2/5] Testing GPU Backend Selection (CUDA/ROCm/Metal/Fallback)..." << std::endl;
    assert(GPUManager::instance().selectOptimalBackend("NVIDIA") == "CUDA");
    assert(GPUManager::instance().selectOptimalBackend("AMD")    == "ROCm");
    assert(GPUManager::instance().selectOptimalBackend("Apple")  == "Metal");
    assert(GPUManager::instance().selectOptimalBackend("Unknown") == "CPU");
    assert(GPUManager::instance().offloadLayersToGPU(28));

    auto gpuStats = GPUManager::instance().queryStats();
    assert(gpuStats.totalVramMiB > 0);
    assert(gpuStats.utilizationPct >= 0.0);
    std::cout << " -> GPU Manager OK! (backend=" << gpuStats.backend
              << ", VRAM=" << gpuStats.usedVramMiB << "/" << gpuStats.totalVramMiB << " MiB)" << std::endl;

    // 3. Hardware-Aware Auto-Tuning
    std::cout << "[3/5] Testing Hardware-Aware Inference Auto-Tuning..." << std::endl;
    // High-end GPU scenario (24 GiB VRAM)
    auto highEndCfg = InferenceOptimizer::instance().autoTune("llama3-70b", 64, 24, 16);
    assert(highEndCfg.quantization == QuantizationLevel::FP16);
    assert(highEndCfg.gpuLayers == 40);
    assert(highEndCfg.useFlashAttention);
    assert(highEndCfg.contextLength == 8192);

    // Mid-range GPU scenario (8 GiB VRAM)
    auto midCfg = InferenceOptimizer::instance().autoTune("llama3-8b", 32, 8, 8);
    assert(midCfg.quantization == QuantizationLevel::GGUF_Q4_K_M);
    assert(midCfg.gpuLayers == 28);

    // CPU-only fallback scenario
    auto cpuCfg = InferenceOptimizer::instance().autoTune("phi3-mini", 16, 0, 4);
    assert(cpuCfg.gpuLayers == 0);
    assert(cpuCfg.quantization == QuantizationLevel::INT4);

    // Verify thread count clamps correctly
    assert(highEndCfg.threadCount > 0 && highEndCfg.threadCount <= 16);
    std::cout << " -> Inference Auto-Tuning OK!" << std::endl;

    // 4. End-to-End Optimization Session
    std::cout << "[4/5] Testing Optimization Session Init & Benchmark..." << std::endl;
    assert(OptimizationManager::instance().initializeOptimization("qwen2.5-coder-7b"));
    auto report = OptimizationManager::instance().runBenchmark("qwen2.5-coder-7b");
    assert(report.firstTokenLatencyMs > 0.0);
    assert(report.tokensPerSecond > 0.0);
    assert(report.memoryFootprintMiB > 0);
    assert(!report.recommendedConfig.empty());
    std::cout << " -> Benchmark OK! ("
              << report.tokensPerSecond << " tok/s, "
              << report.firstTokenLatencyMs << " ms TTFT)" << std::endl;

    // 5. Memory Mapping & KV Cache Sizing
    std::cout << "[5/5] Testing Memory Optimization (mmap, KV Cache, Context Length)..." << std::endl;
    assert(highEndCfg.enableMemoryMapping);
    assert(highEndCfg.kvCacheSizeMiB == 3072); // 24 GiB / 8 = 3072 MiB
    assert(midCfg.kvCacheSizeMiB == 1024);     // 8 GiB / 8 = 1024 MiB
    assert(cpuCfg.kvCacheSizeMiB == 512);      // no GPU -> 512 MiB default
    std::cout << " -> Memory Optimizer OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 172: LOCAL AI OPTIMIZATION TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
