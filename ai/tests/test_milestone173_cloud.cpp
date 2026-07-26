#include <iostream>
#include <cassert>
#include "nexus/ai/cloud/cloud_manager.hpp"
#include "nexus/ai/cloud/cloud_authentication.hpp"
#include "nexus/ai/cloud/hybrid_inference_router.hpp"
#include "nexus/ai/cloud/workspace_sync_manager.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 173: Hybrid AI Cloud Platform Test Suite ===" << std::endl;

    // 1. Cloud Platform Init with Privacy-First Default
    std::cout << "[1/5] Testing Cloud Platform Init with Privacy Policy..." << std::endl;
    assert(CloudManager::instance().initializeCloudPlatform(PrivacyPolicy::NEVER_UPLOAD_CODE));
    assert(CloudManager::instance().setPrivacyPolicy(PrivacyPolicy::ASK_EVERY_TIME));

    auto providerHealth = CloudManager::instance().getProviderHealth();
    assert(providerHealth.size() >= 4);

    // Local backend must always be available
    bool localFound = false;
    for (const auto& p : providerHealth) {
        if (p.providerId == "local") { localFound = true; assert(p.isConnected); }
    }
    assert(localFound);
    std::cout << " -> Cloud Platform Init OK! (" << providerHealth.size() << " providers)" << std::endl;

    // 2. Secure Authentication & Encrypted Credential Storage
    std::cout << "[2/5] Testing API Key & OAuth2 Authentication..." << std::endl;
    auto apiKeyCred = CloudAuthentication::instance().authenticate(
        "openai", AuthMethod::API_KEY, "sk-test-nexus-key-abc123");
    assert(apiKeyCred.isValid);
    assert(apiKeyCred.encryptedToken.find("sk-") == std::string::npos); // must not store raw key
    assert(CloudAuthentication::instance().validateCredential(apiKeyCred));

    auto oauthCred = CloudAuthentication::instance().authenticate(
        "azure", AuthMethod::OAUTH2, "eyJhbGciOiJSUzI1NiJ9.test");
    assert(oauthCred.isValid);
    assert(CloudAuthentication::instance().revokeCredential("azure"));
    std::cout << " -> Authentication OK! (credentials encrypted at rest)" << std::endl;

    // 3. Hybrid Routing Decision Engine
    std::cout << "[3/5] Testing Hybrid Inference Router (LOCAL/CLOUD/HYBRID/PRIVACY)..." << std::endl;
    auto localRoute = HybridInferenceRouter::instance().route(
        "complete this function", RoutingMode::LOCAL_ONLY);
    assert(localRoute.selectedBackend == "local");
    assert(!localRoute.dataWillLeaveDevice);
    assert(!localRoute.requiresUserApproval);

    auto cloudRoute = HybridInferenceRouter::instance().route(
        "summarize my codebase", RoutingMode::CLOUD_ONLY);
    assert(cloudRoute.dataWillLeaveDevice);
    assert(cloudRoute.requiresUserApproval); // must gate on user approval

    auto hybridPrivacy = HybridInferenceRouter::instance().route(
        "suggest refactoring", RoutingMode::HYBRID, RoutingStrategy::PRIVACY_AWARE);
    assert(hybridPrivacy.selectedBackend == "local");
    assert(!hybridPrivacy.dataWillLeaveDevice);

    auto hybridLatency = HybridInferenceRouter::instance().route(
        "large context synthesis", RoutingMode::HYBRID, RoutingStrategy::LATENCY_AWARE);
    assert(hybridLatency.requiresUserApproval); // cloud-bound requests always need approval

    auto offlineRoute = HybridInferenceRouter::instance().route(
        "any request", RoutingMode::OFFLINE);
    assert(offlineRoute.selectedBackend == "local");
    assert(!offlineRoute.dataWillLeaveDevice);
    std::cout << " -> Hybrid Router OK! (privacy-first default confirmed)" << std::endl;

    // 4. Encrypted Workspace Synchronization with Conflict Resolution
    std::cout << "[4/5] Testing Encrypted Workspace Sync & Conflict Detection..." << std::endl;
    auto syncResult = WorkspaceSyncManager::instance().syncWorkspace(".", true);
    assert(syncResult.success);
    assert(syncResult.encryptionUsed);
    assert(syncResult.filesUploaded > 0);
    assert(syncResult.filesDownloaded > 0);
    assert(!syncResult.conflicts.empty());
    assert(syncResult.conflicts[0].resolution == "LOCAL_WINS");

    assert(WorkspaceSyncManager::instance().restoreFromBackup("backup-2026-07-26"));
    std::cout << " -> Workspace Sync OK! ("
              << syncResult.filesUploaded << " up, "
              << syncResult.filesDownloaded << " down, "
              << syncResult.conflicts.size() << " conflict resolved)" << std::endl;

    // 5. Provider Health Monitoring
    std::cout << "[5/5] Testing Cloud Provider Health Monitor..." << std::endl;
    auto health = CloudManager::instance().getProviderHealth();
    size_t healthyCount = 0;
    for (const auto& p : health) {
        if (p.isConnected) ++healthyCount;
    }
    assert(healthyCount >= 3); // openai, anthropic, local
    std::cout << " -> Provider Health Monitor OK! ("
              << healthyCount << "/" << health.size() << " providers online)" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 173: HYBRID AI CLOUD PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
