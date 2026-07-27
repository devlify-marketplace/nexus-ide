#ifndef NEXUS_WASM_COMPILER_TOOLCHAIN_HPP
#define NEXUS_WASM_COMPILER_TOOLCHAIN_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::wasm {

struct WasmCompilationResult {
    bool success{true};
    std::string pluginId;
    size_t compiledBytecodeSize{0};
    std::string buildOutputLog;
    std::vector<uint8_t> wasmBinary;
};

class WasmCompilerToolchain {
public:
    WasmCompilerToolchain();
    ~WasmCompilerToolchain();

    WasmCompilationResult compileExtensionSource(const std::string& sourceDir, const std::string& manifestPath);
    bool validateManifestSchema(const std::string& manifestPath);

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::wasm

#endif // NEXUS_WASM_COMPILER_TOOLCHAIN_HPP
