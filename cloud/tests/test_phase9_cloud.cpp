#include <iostream>
#include <cassert>
#include "nexus/cloud/cloud_platform.hpp"

using namespace nexus::cloud;

int main() {
    std::cout << "=== Nexus IDE Phase 9: Cloud Platform & Remote Development Test Suite ===" << std::endl;

    // 1. Remote Development Engine (SSH/Docker/WSL/DevContainers)
    std::cout << "[1/3] Testing Remote Development Engine (SSH/Docker/WSL)..." << std::endl;
    assert(RemoteDevManager::instance().connectRemoteHost(ConnectionType::SSH, "ssh://dev.nexus.cloud:22"));
    assert(RemoteDevManager::instance().isConnected());
    std::cout << " -> Remote Development Engine OK!" << std::endl;

    // 2. Cloud Workspace Sync Engine
    std::cout << "[2/3] Testing Workspace Synchronization Engine..." << std::endl;
    assert(CloudWorkspaceSync::instance().syncWorkspace("workspace-909"));
    assert(CloudWorkspaceSync::instance().getSyncStatus() == "Synced");
    std::cout << " -> Workspace Sync Engine OK!" << std::endl;

    // 3. Enterprise Auth Manager (OAuth/SAML/SSO)
    std::cout << "[3/3] Testing Enterprise SAML/OAuth Authentication..." << std::endl;
    assert(EnterpriseAuthManager::instance().authenticateSAML("https://sso.enterprise.com", "valid-jwt-token"));
    assert(EnterpriseAuthManager::instance().isAuthenticated());
    std::cout << " -> Enterprise Auth Manager OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 9: CLOUD PLATFORM & REMOTE DEV TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
