#include "nexus/wasm/wasm_security_manager.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::wasm;

int main() {
    std::cout << "=== Nexus IDE Milestone 203: Wasm Sandbox Security Manager Test ===" << std::endl;

    WasmSecurityManager manager;

    WasmManifest manifest;
    manifest.pluginId = "ext-rust-fmt";
    manifest.name = "Rust Code Formatter WASM";
    manifest.version = "1.0.0";
    manifest.requestedCapabilities = { WasmCapability::FileSystemRead, WasmCapability::FileSystemWrite };

    std::vector<uint8_t> mockWasmBytecode = {0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00}; // Standard WASM Magic Header

    std::cout << "[1/3] Loading & Validating WASM Plugin bytecode sandbox..." << std::endl;
    bool loaded = manager.loadAndValidatePlugin(manifest, mockWasmBytecode);
    assert(loaded);
    std::cout << " -> Plugin Loaded OK! ID: " << manifest.pluginId << std::endl;

    std::cout << "\n[2/3] Auditing Granular Capability Security Permissions..." << std::endl;
    assert(manager.hasPermission("ext-rust-fmt", WasmCapability::FileSystemRead));
    assert(manager.hasPermission("ext-rust-fmt", WasmCapability::FileSystemWrite));
    assert(!manager.hasPermission("ext-rust-fmt", WasmCapability::NetworkHttp)); // Security isolation check
    std::cout << " -> File System Permissions: GRANTED ✅" << std::endl;
    std::cout << " -> Network HTTP Permission: DENIED (Security Isolated) ✅" << std::endl;

    std::cout << "\n[3/3] Revoking Capability at runtime..." << std::endl;
    manager.revokeCapability("ext-rust-fmt", WasmCapability::FileSystemWrite);
    assert(!manager.hasPermission("ext-rust-fmt", WasmCapability::FileSystemWrite));
    std::cout << " -> File System Write Permission Revoked OK! ✅" << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 203: WASM SECURITY MANAGER PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
