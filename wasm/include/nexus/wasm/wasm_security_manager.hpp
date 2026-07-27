#ifndef NEXUS_WASM_SECURITY_MANAGER_HPP
#define NEXUS_WASM_SECURITY_MANAGER_HPP

#include <string>
#include <vector>
#include <memory>
#include <unordered_set>

namespace nexus::wasm {

enum class WasmCapability {
    FileSystemRead,
    FileSystemWrite,
    NetworkHttp,
    AstQuery,
    LspInteract
};

struct WasmManifest {
    std::string pluginId;
    std::string name;
    std::string version;
    std::vector<WasmCapability> requestedCapabilities;
};

class WasmSecurityManager {
public:
    WasmSecurityManager();
    ~WasmSecurityManager();

    bool loadAndValidatePlugin(const WasmManifest& manifest, const std::vector<uint8_t>& wasmBytes);
    bool hasPermission(const std::string& pluginId, WasmCapability cap) const;
    void revokeCapability(const std::string& pluginId, WasmCapability cap);

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::wasm

#endif // NEXUS_WASM_SECURITY_MANAGER_HPP
