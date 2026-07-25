#include <iostream>
#include <cassert>
#include "nexus/dev/compiler_manager.hpp"
#include "nexus/dev/dev_tools.hpp"

using namespace nexus::dev;

int main() {
    std::cout << "=== Nexus Native C++20 Development Platform STEP 4 Test ===" << std::endl;

    // 1. Compiler Manager
    std::cout << "[1/5] Compiler Manager Test..." << std::endl;
    CompilerManager compiler("clang++");
    auto buildRes = compiler.compileFile("main.cpp", "main.out", {"-O3", "-std=c++20"});
    assert(buildRes.success);
    assert(buildRes.exitCode == 0);
    std::cout << " -> Compiler Manager OK!" << std::endl;

    // 2. LSP Client
    std::cout << "[2/5] Language Server Protocol Client Test..." << std::endl;
    LSPClient lsp;
    lsp.startServer("cpp", "clangd");
    assert(lsp.isConnected());
    std::string hoverText = lsp.requestHover("main.cpp", 10, 5);
    assert(!hoverText.empty());
    std::cout << " -> LSP Client OK!" << std::endl;

    // 3. Debugger Adapter
    std::cout << "[3/5] Debugger Adapter Test..." << std::endl;
    DebuggerAdapter dbg;
    dbg.attach(1234);
    assert(dbg.isAttached());
    dbg.addBreakpoint("main.cpp", 15);
    std::cout << " -> Debugger Adapter OK!" << std::endl;

    // 4. Git Engine
    std::cout << "[4/5] Native Git Engine Test..." << std::endl;
    GitEngine git;
    git.openRepository(".");
    auto changed = git.getChangedFiles();
    assert(!changed.empty());
    assert(git.commit("feat: native dev tools"));
    std::cout << " -> Git Engine OK!" << std::endl;

    // 5. Task Runner
    std::cout << "[5/5] Task Runner Test..." << std::endl;
    TaskRunner runner;
    int code = runner.runTask("build", "cmake --build .");
    assert(code == 0);
    std::cout << " -> Task Runner OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "STEP 4: ALL DEVELOPMENT PLATFORM MODULES PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
