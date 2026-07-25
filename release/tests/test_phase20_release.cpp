#include <iostream>
#include <cassert>
#include "nexus/release/release_platform.hpp"

using namespace nexus::release;

int main() {
    std::cout << "=== Nexus IDE Phase 20: Production Hardening & Release Test Suite ===" << std::endl;

    // 1. Unified 20-Phase IDE Integration
    std::cout << "[1/4] Validating 20-Phase Unified IDE Subsystem Integration..." << std::endl;
    assert(IDEEngineIntegrator::instance().getIntegratedPhaseCount() == 20);
    auto status = IDEEngineIntegrator::instance().validateProductionStatus();
    assert(status.allSubsystemsIntegrated);
    assert(status.apisFrozen);
    assert(status.securityScanPassed);
    assert(status.versionTag == "1.0.0");
    std::cout << " -> Unified IDE Integration OK!" << std::endl;

    // 2. Migration Platform (VS Code & JetBrains)
    std::cout << "[2/4] Testing VS Code & JetBrains Migration Assistant..." << std::endl;
    MigrationPlatform mig;
    assert(mig.importVSCodeSettings("~/.config/Code/User/settings.json"));
    assert(mig.importJetBrainsSettings("~/.config/JetBrains/CLion2026.1"));
    std::cout << " -> Migration Platform OK!" << std::endl;

    // 3. Production Cross-Platform Installer Bundler
    std::cout << "[3/4] Generating Production Installer Packages (AppImage, DEB, RPM, DMG, MSIX)..." << std::endl;
    ProductionInstallerBundler bundler;
    auto pkgs = bundler.generateAllProductionInstallers("./dist");
    assert(pkgs.size() == 5);
    std::cout << " -> Production Installers OK! (Generated 5 cross-platform bundles)" << std::endl;

    // 4. v1.0 Launch Manager & Report
    std::cout << "[4/4] Generating Nexus IDE v1.0 Production Launch Report..." << std::endl;
    std::string tag = LaunchManager::instance().getRecommendedGitTag();
    assert(tag == "v1.0.0");
    std::string report = LaunchManager::instance().generateProductionReleaseReport();
    assert(report.find("READY FOR GLOBAL LAUNCH") != std::string::npos);
    std::cout << "\n" << report << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "NEXUS IDE v1.0 PRODUCTION RELEASE TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
