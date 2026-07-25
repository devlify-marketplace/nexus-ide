#include <iostream>
#include <chrono>
#include "nexus/core/runtime_manager.hpp"

int main() {
    std::cout << "=== Nexus IDE Phase 1 Core Runtime Performance Benchmark ===" << std::endl;

    auto start = std::chrono::high_resolution_clock::now();
    nexus::runtime::RuntimeManager::instance().initialize();
    auto end = std::chrono::high_resolution_clock::now();

    auto duration = std::chrono::duration_cast<std::chrono::microseconds>(end - start).count();
    std::cout << "Core Runtime Startup Latency: " << duration << " microseconds" << std::endl;
    nexus::runtime::RuntimeManager::instance().shutdown();

    std::cout << "BENCHMARK COMPLETE ✅" << std::endl;
    return 0;
}
