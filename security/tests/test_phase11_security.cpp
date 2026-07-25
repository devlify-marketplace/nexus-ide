#include <iostream>
#include <cassert>
#include "nexus/security/security_platform.hpp"

using namespace nexus::security;

int main() {
    std::cout << "=== Nexus IDE Phase 11: Enterprise Security Platform Test Suite ===" << std::endl;

    // 1. WebAuthn & FIDO2 Identity Auth
    std::cout << "[1/4] Testing FIDO2/WebAuthn Identity Authentication..." << std::endl;
    assert(IdentityManager::instance().authenticateWebAuthn("user_admin", "passkey-signature"));
    assert(IdentityManager::instance().getUserRole("user_admin") == UserRole::Admin);
    std::cout << " -> Identity Manager OK!" << std::endl;

    // 2. Encrypted Credential Vault
    std::cout << "[2/4] Testing Encrypted Credential Vault..." << std::endl;
    CredentialVault::instance().storeSecret("GITHUB_TOKEN", "ghp_securetoken123");
    assert(CredentialVault::instance().retrieveSecret("GITHUB_TOKEN") == "ghp_securetoken123");
    std::cout << " -> Credential Vault OK!" << std::endl;

    // 3. Cryptographic AES-256 Engine
    std::cout << "[3/4] Testing Cryptographic AES-256 Payload Engine..." << std::endl;
    CryptoEngine crypto;
    std::string cipher = crypto.encryptAES256("Sensitive Code Data", "master-key");
    std::string plain = crypto.decryptAES256(cipher, "master-key");
    assert(plain == "Sensitive Code Data");
    std::cout << " -> Crypto Engine OK!" << std::endl;

    // 4. Immutable Audit Log Platform
    std::cout << "[4/4] Testing Immutable Security Audit Logger..." << std::endl;
    AuditLogger::instance().logEvent("AUTH_SUCCESS", "User user_admin logged in via FIDO2 passkey");
    assert(AuditLogger::instance().getLogCount() == 1);
    std::cout << " -> Audit Logger OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 11: ENTERPRISE SECURITY PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
