#include <iostream>
#include <cassert>
#include "nexus/extensions/extension_platform.hpp"

using namespace nexus::extensions;

int main() {
    std::cout << "=== Nexus IDE Phase 7: Extension SDK & Marketplace Test Suite ===" << std::endl;

    // 1. Marketplace Discovery
    std::cout << "[1/4] Testing Extension Marketplace Search..." << std::endl;
    auto results = MarketplaceClient::instance().searchMarketplace("cpp");
    assert(!results.empty());
    assert(results[0].id == "nexus.cpp-pack");
    std::cout << " -> Marketplace Search OK!" << std::endl;

    // 2. Extension Installation & Sandbox Runtime
    std::cout << "[2/4] Testing Extension Installation & Sandbox Runtime..." << std::endl;
    assert(MarketplaceClient::instance().installExtension("nexus.cpp-pack"));
    assert(ExtensionRuntime::instance().getLoadedCount() == 1);
    std::cout << " -> Extension Runtime OK!" << std::endl;

    // 3. Permission Manager
    std::cout << "[3/4] Testing Capability Permission System..." << std::endl;
    assert(PermissionManager::instance().requestPermission("nexus.cpp-pack", "FILESYSTEM_READ"));
    std::cout << " -> Permission System OK!" << std::endl;

    // 4. Extension Unloading
    std::cout << "[4/4] Testing Extension Hot Unload..." << std::endl;
    ExtensionRuntime::instance().unloadExtension("nexus.cpp-pack");
    assert(ExtensionRuntime::instance().getLoadedCount() == 0);
    std::cout << " -> Extension Hot Unload OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 7: EXTENSION SDK & MARKETPLACE TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
