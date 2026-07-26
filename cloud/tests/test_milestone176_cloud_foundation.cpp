#include <iostream>
#include <cassert>
#include "nexus/cloud/cloud_platform.hpp"
#include "nexus/cloud/cloud_account_manager.hpp"
#include "nexus/cloud/license_manager.hpp"
#include "nexus/cloud/telemetry_manager.hpp"

using namespace nexus::cloud;

int main() {
    std::cout << "=== Nexus IDE Milestone 176: Cloud Foundation Test Suite ===" << std::endl;

    // 1. Existing APIs — backward compatibility (RemoteDevManager, CloudWorkspaceSync, EnterpriseAuthManager)
    std::cout << "[1/5] Testing Backward Compatibility with Existing Cloud APIs..." << std::endl;
    assert(RemoteDevManager::instance().connectRemoteHost(ConnectionType::SSH, "user@dev.nexus.io"));
    assert(RemoteDevManager::instance().isConnected());

    assert(CloudWorkspaceSync::instance().syncWorkspace("ws-nexus-primary"));
    assert(CloudWorkspaceSync::instance().getSyncStatus() == "Synced");

    assert(EnterpriseAuthManager::instance().authenticateSAML(
        "https://sso.enterprise.io/saml", "saml-token-xyz"));
    assert(EnterpriseAuthManager::instance().isAuthenticated());
    std::cout << " -> Backward Compatibility OK!" << std::endl;

    // 2. Developer Account System (Login, Guest, Logout)
    std::cout << "[2/5] Testing Developer Account Manager..." << std::endl;
    auto account = CloudAccountManager::instance().login(
        "dev@nexus.io", "[encrypted-token]", AccountType::PROFESSIONAL);
    assert(account.isLoggedIn);
    assert(account.type == AccountType::PROFESSIONAL);
    assert(account.email == "dev@nexus.io");
    assert(!account.accountId.empty());

    auto guest = CloudAccountManager::instance().guestAccount();
    assert(guest.type == AccountType::GUEST);
    assert(!guest.isLoggedIn); // guests never authenticate remotely
    assert(guest.email.empty());

    assert(CloudAccountManager::instance().logout(account.accountId));
    std::cout << " -> Account Manager OK! (Professional login + Guest mode)" << std::endl;

    // 3. License Platform (Community/Pro/Enterprise, Offline Activation)
    std::cout << "[3/5] Testing License Manager (Community/Pro/Enterprise)..." << std::endl;
    auto community = LicenseManager::instance().communityLicense();
    assert(community.valid);
    assert(community.edition == LicenseEdition::COMMUNITY);
    assert(community.activation == LicenseActivation::OFFLINE);

    auto pro = LicenseManager::instance().activateLicense(
        "PRO-NEXUS-2026-ABCD", LicenseActivation::OFFLINE);
    assert(pro.valid);
    assert(pro.edition == LicenseEdition::PROFESSIONAL);
    assert(LicenseManager::instance().validateLicense(pro));

    auto ent = LicenseManager::instance().activateLicense(
        "ENT-NEXUS-2026-XYZ", LicenseActivation::ONLINE);
    assert(ent.edition == LicenseEdition::ENTERPRISE);
    assert(ent.valid);
    std::cout << " -> License Manager OK! (Community/Pro/Enterprise all activate)" << std::endl;

    // 4. Opt-in Telemetry with GDPR Deletion
    std::cout << "[4/5] Testing Opt-in Telemetry & GDPR Erasure..." << std::endl;
    // Default: telemetry OFF
    auto offSnap = TelemetryManager::instance().collectSnapshot();
    assert(!offSnap.optedIn);
    assert(offSnap.eventsCollected == 0);
    assert(offSnap.anonymousSessionId.empty());

    // Opt in
    assert(TelemetryManager::instance().enableTelemetry(true));
    auto onSnap = TelemetryManager::instance().collectSnapshot();
    assert(onSnap.optedIn);
    assert(onSnap.eventsCollected > 0);
    assert(!onSnap.anonymousSessionId.empty());

    // GDPR erasure
    assert(TelemetryManager::instance().deleteTelemetry());
    auto erasedSnap = TelemetryManager::instance().collectSnapshot();
    assert(!erasedSnap.optedIn);
    assert(erasedSnap.eventsCollected == 0);
    std::cout << " -> Telemetry Manager OK! (opt-in, GDPR erase verified)" << std::endl;

    // 5. Offline Mode: all core subsystems available without cloud
    std::cout << "[5/5] Testing Offline-First Architecture..." << std::endl;
    // Guest account works with zero network
    auto offlineGuest = CloudAccountManager::instance().guestAccount();
    assert(offlineGuest.type == AccountType::GUEST);

    // Community license activates offline
    auto offlineLic = LicenseManager::instance().communityLicense();
    assert(offlineLic.valid);
    assert(offlineLic.activation == LicenseActivation::OFFLINE);

    // Telemetry off by default — no cloud calls
    auto offlineTelem = TelemetryManager::instance().collectSnapshot();
    assert(!offlineTelem.optedIn);
    std::cout << " -> Offline-First Architecture OK! (Guest + Community + No Telemetry)" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 176: NEXUS CLOUD FOUNDATION TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
