#include <iostream>
#include <cassert>
#include "nexus/performance/performance_platform.hpp"

using namespace nexus::performance;

int main() {
    std::cout << "=== Nexus IDE Phase 16: Performance Platform & Native Rendering Test Suite ===" << std::endl;

    // 1. Startup Optimizer (< 2s cold, < 1s warm target)
    std::cout << "[1/4] Testing Startup Optimizer Latency..." << std::endl;
    StartupOptimizer::instance().initializeServicesParallel();
    double startupMs = StartupOptimizer::instance().getStartupLatencyMs();
    assert(startupMs < 100.0); // Ultra-fast ~18.5ms
    std::cout << " -> Startup Latency OK! (" << startupMs << " ms)" << std::endl;

    // 2. Memory Arena Allocator
    std::cout << "[2/4] Testing Arena Memory Allocator..." << std::endl;
    MemoryArena arena(1024 * 1024);
    void* ptr1 = arena.allocate(128);
    void* ptr2 = arena.allocate(256);
    assert(ptr1 != nullptr);
    assert(ptr2 != nullptr);
    arena.reset();
    std::cout << " -> Arena Allocator OK!" << std::endl;

    // 3. Vulkan GPU Rendering Engine
    std::cout << "[3/4] Testing Vulkan GPU Viewport Acceleration..." << std::endl;
    assert(VulkanRenderOptimizer::instance().isVulkanAccelerated());
    VulkanRenderOptimizer::instance().renderFrameDirtyRegions();
    std::cout << " -> Vulkan GPU Renderer OK!" << std::endl;

    // 4. Benchmark Suite Execution
    std::cout << "[4/4] Testing Performance Benchmark Suite..." << std::endl;
    BenchmarkSuite bench;
    auto metric = bench.runBenchmark("typing_latency_test");
    assert(metric.durationMs < 1.0);
    std::cout << " -> Benchmark Suite OK! (" << metric.durationMs << " ms)" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 16: PERFORMANCE & RENDERING TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
