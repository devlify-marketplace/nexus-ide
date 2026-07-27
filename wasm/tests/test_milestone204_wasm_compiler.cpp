#include "nexus/wasm/wasm_compiler_toolchain.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::wasm;

int main() {
    std::cout << "=== Nexus IDE Milestone 204: WASM Compiler Toolchain & Manifest Validator Test ===" << std::endl;

    WasmCompilerToolchain compiler;

    std::cout << "[1/2] Validating Plugin Extension Manifest Schema..." << std::endl;
    bool valid = compiler.validateManifestSchema("extension.json");
    assert(valid);
    std::cout << " -> Manifest Schema Validated OK! ✅" << std::endl;

    std::cout << "\n[2/2] Compiling Extension Source to Target wasm32-unknown-unknown..." << std::endl;
    auto res = compiler.compileExtensionSource("/plugins/my_plugin", "extension.json");
    std::cout << " -> Compiled Bytecode Size : " << res.compiledBytecodeSize << " bytes" << std::endl;
    std::cout << " -> Build Output Log       : " << res.buildOutputLog << std::endl;
    assert(res.success);
    assert(res.compiledBytecodeSize > 0);

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 204: WASM COMPILER TOOLCHAIN PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
