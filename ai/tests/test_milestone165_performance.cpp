#include <iostream>
#include <cassert>
#include "nexus/ai/performance/performance_manager.hpp"
#include "nexus/ai/profiler/profiler_engine.hpp"
#include "nexus/ai/profiler/memory_analyzer.hpp"
#include "nexus/ai/profiler/benchmark_engine.hpp"
#include "nexus/ai/performance/optimization_advisor.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 165: AI Performance Platform Test Suite ===" << std::endl;

    // 1. CPU Function Profiling & Hot Path Detection
    std::cout << "[1/4] Testing CPU Profiler & Hot Path Detection..." << std::endl;
    auto hotPaths = ProfilerEngine::instance().profileHotPaths("nexus_ide_binary");
    assert(!hotPaths.empty());
    assert(hotPaths[0].cpuPercentage > 30.0);
    std::cout << " -> CPU Hot Path Profiler OK!" << std::endl;

    // 2. Memory Leak Profiling
    std::cout << "[2/4] Testing Heap Allocation & Memory Leak Profiler..." << std::endl;
    auto leaks = MemoryAnalyzer::instance().detectMemoryLeaks("nexus_ide");
    assert(!leaks.empty());
    assert(leaks[0].leakedBytes > 0);
    std::cout << " -> Memory Leak Profiler OK!" << std::endl;

    // 3. Automated Benchmark Engine Suite
    std::cout << "[3/4] Testing Micro Benchmark Engine Suite..." << std::endl;
    auto bench = BenchmarkEngine::instance().runSuite("AI Suite");
    assert(bench.size() >= 2);
    assert(!bench[0].isRegression);
    std::cout << " -> Benchmark Engine Suite OK!" << std::endl;

    // 4. Optimization Advisor Code Fix Previews
    std::cout << "[4/4] Testing Optimization Advisor SIMD & Speedup Suggestions..." << std::endl;
    auto opts = OptimizationAdvisor::instance().generateOptimizationSuggestions(".");
    assert(!opts.empty());
    assert(opts[0].estimatedSpeedupFactor > 1.0);
    assert(opts[0].requiresUserApproval);
    std::cout << " -> Optimization Advisor Suggestions OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 165: AI PERFORMANCE PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
