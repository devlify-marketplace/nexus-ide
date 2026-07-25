#include <iostream>
#include <cassert>
#include "nexus/core/runtime_manager.hpp"
#include "nexus/core/app_context.hpp"
#include "nexus/core/thread_pool.hpp"
#include "nexus/core/diagnostics_engine.hpp"

using namespace nexus::runtime;
using namespace nexus::core;
using namespace nexus::scheduler;
using namespace nexus::diagnostics;

int main() {
    std::cout << "=== Nexus IDE Phase 1: Core Runtime Foundation Test Suite ===" << std::endl;

    // 1. Runtime Manager Lifecycle
    std::cout << "[1/4] Testing Runtime Manager Lifecycle..." << std::endl;
    assert(RuntimeManager::instance().initialize());
    assert(RuntimeManager::instance().isRunning());
    std::cout << " -> Runtime Manager OK!" << std::endl;

    // 2. Application Context
    std::cout << "[2/4] Testing Application Context..." << std::endl;
    AppContext::instance().setEnvironmentVariable("NEXUS_MODE", "PRODUCTION");
    assert(AppContext::instance().getEnvironmentVariable("NEXUS_MODE") == "PRODUCTION");
    assert(AppContext::instance().getVersion() == "1.0.0-RC");
    std::cout << " -> App Context OK!" << std::endl;

    // 3. Thread Pool Task Execution
    std::cout << "[3/4] Testing Thread Pool Worker Execution..." << std::endl;
    {
        ThreadPool pool(2);
        auto fut = pool.enqueue([]() { return 42; });
        assert(fut.get() == 42);
    }
    std::cout << " -> Thread Pool OK!" << std::endl;

    // 4. Diagnostics Engine
    std::cout << "[4/4] Testing Diagnostics Engine..." << std::endl;
    auto metrics = DiagnosticsEngine::instance().captureMetrics();
    assert(metrics.memoryAllocatedBytes > 0);
    assert(metrics.activeThreadCount > 0);
    std::cout << " -> Diagnostics Engine OK!" << std::endl;

    // Cleanup Runtime
    RuntimeManager::instance().shutdown();
    assert(RuntimeManager::instance().getState() == State::SHUTDOWN);

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 1: CORE RUNTIME FOUNDATION TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
