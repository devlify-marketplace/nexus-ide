#include "nexus/wasm/wasm_security_manager.hpp"
#include <unordered_map>
#include <iostream>

namespace nexus::wasm {

class WasmSecurityManager::Impl {
public:
    std::unordered_map<std::string, WasmManifest> plugins_;
    std::unordered_map<std::string, std::unordered_set<int>> activeCapabilities_;

    Impl() = default;
};

WasmSecurityManager::WasmSecurityManager() : impl_(std::make_unique<Impl>()) {}
WasmSecurityManager::~WasmSecurityManager() = default;

bool WasmSecurityManager::loadAndValidatePlugin(const WasmManifest& manifest, const std::vector<uint8_t>& wasmBytes) {
    if (wasmBytes.empty()) return false;

    impl_->plugins_[manifest.pluginId] = manifest;

    for (auto cap : manifest.requestedCapabilities) {
        impl_->activeCapabilities_[manifest.pluginId].insert(static_cast<int>(cap));
    }

    return true;
}

bool WasmSecurityManager::hasPermission(const std::string& pluginId, WasmCapability cap) const {
    auto it = impl_->activeCapabilities_.find(pluginId);
    if (it != impl_->activeCapabilities_.end()) {
        return it->second.find(static_cast<int>(cap)) != it->second.end();
    }
    return false;
}

void WasmSecurityManager::revokeCapability(const std::string& pluginId, WasmCapability cap) {
    auto it = impl_->activeCapabilities_.find(pluginId);
    if (it != impl_->activeCapabilities_.end()) {
        it->second.erase(static_cast<int>(cap));
    }
}

} // namespace nexus::wasm
