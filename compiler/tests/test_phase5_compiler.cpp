#include <iostream>
#include <cassert>
#include "nexus/compiler/compiler_platform.hpp"

using namespace nexus::compiler;
using namespace nexus::build;
using namespace nexus::debugger;
using namespace nexus::profiler;

int main() {
    std::cout << "=== Nexus IDE Phase 5: Compiler, Build & Debugger Engine Test Suite ===" << std::endl;

    // 1. Compiler Toolchains
    std::cout << "[1/4] Testing Compiler Discovery & Toolchain Registration..." << std::endl;
    std::vector<std::string> compilers = {
        "clang++", "gcc", "msvc", "rustc", "go", "python3", "javac", "kotlinc", "csc", "php", "node"
    };
    for (const auto& comp : compilers) {
        CompilerManager::instance().registerCompiler(comp, "/usr/bin/" + comp);
        assert(CompilerManager::instance().isCompilerAvailable(comp));
    }
    assert(CompilerManager::instance().getRegisteredCompilerCount() == 11);
    std::cout << " -> Compiler Manager OK!" << std::endl;

    // 2. Build Pipeline
    std::cout << "[2/4] Testing Build Manager Pipeline..." << std::endl;
    assert(BuildManager::instance().executePipeline("all", "build"));
    std::cout << " -> Build Manager OK!" << std::endl;

    // 3. Native Debugger Engine
    std::cout << "[3/4] Testing Native LLDB/GDB Debugger Engine..." << std::endl;
    DebuggerEngine::instance().addBreakpoint("src/main.cpp", 10);
    assert(DebuggerEngine::instance().launchTarget("bin/app"));
    assert(DebuggerEngine::instance().getState() == DebuggerState::Running);
    std::cout << " -> Debugger Engine OK!" << std::endl;

    // 4. CPU & Memory Profiler
    std::cout << "[4/4] Testing CPU & Memory Profiler..." << std::endl;
    auto snap = ProfilerEngine::instance().captureSnapshot();
    assert(snap.cpuPercentage > 0.0);
    assert(snap.memoryUsageBytes > 0);
    std::cout << " -> Profiler Engine OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 5: COMPILER, BUILD & DEBUGGER PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
