#include <iostream>
#include <cassert>
#include "nexus/ecosystem/ecosystem_platform.hpp"

using namespace nexus::ecosystem;

int main() {
    std::cout << "=== Nexus IDE Phase 19: Developer Ecosystem & Global SDK Test Suite ===" << std::endl;

    // 1. Multi-Language SDK Generator Platform
    std::cout << "[1/4] Testing Multi-Language SDK Generator Platform..." << std::endl;
    auto langs = SDKPlatform::instance().getSupportedLanguages();
    assert(langs.size() == 10);
    std::string pkg = SDKPlatform::instance().generateSDKPackage("TypeScript", "v1.0.0");
    assert(pkg.find("TypeScript") != std::string::npos);
    std::cout << " -> SDK Platform OK!" << std::endl;

    // 2. Global Developer Portal Backend
    std::cout << "[2/4] Testing Global Developer Portal Publishing Engine..." << std::endl;
    assert(DeveloperPortalBackend::instance().publishExtensionPackage("token_dev_99", "./ext.vsix"));
    assert(DeveloperPortalBackend::instance().getRegisteredDeveloperCount() == 45000);
    std::cout << " -> Developer Portal OK!" << std::endl;

    // 3. AI Documentation Assistant
    std::cout << "[3/4] Testing AI Documentation Assistant NL Search..." << std::endl;
    AIDocumentationAssistant aiDoc;
    std::string searchRes = aiDoc.searchDocumentationNL("How to register WASM extension?");
    assert(searchRes.find("AI Doc Result") != std::string::npos);
    std::cout << " -> AI Doc Assistant OK!" << std::endl;

    // 4. Developer Certification Platform
    std::cout << "[4/4] Testing Developer Certification & Verification API..." << std::endl;
    CertificationPlatform cert;
    auto issued = cert.issueCertificate("Alex Dev", "Nexus AI Developer");
    assert(issued.isVerified);
    auto verified = cert.verifyCertificate(issued.certId);
    assert(verified.isVerified);
    assert(verified.candidateName == "Alex Dev");
    std::cout << " -> Certification Platform OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 19: DEVELOPER ECOSYSTEM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
