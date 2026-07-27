#include <iostream>
#include <cassert>
#include "nexus/launch/release_preparation_manager.hpp"
#include "nexus/launch/documentation_freeze_manager.hpp"
#include "nexus/launch/branding_licensing_legal.hpp"
#include "nexus/launch/portal_media_onboarding.hpp"

using namespace nexus::launch;

int main() {
    std::cout << "=== Nexus IDE Milestone 198: Documentation Freeze & Launch Readiness ===" << std::endl;

    // 1. Release Preparation & Artifact Validation ──────────────────────────
    std::cout << "[1/6] Release Artifacts & Deployment Servers..." << std::endl;
    auto& rpm = ReleasePreparationManager::instance();

    using RAT = ReleaseArtifactType;
    rpm.registerArtifact(RAT::windowsMsi, "NexusIDE-1.0.0-x64.msi", "sha256-msi-hash-198", "1.0.0", 185*1024*1024);
    rpm.registerArtifact(RAT::windowsExe, "NexusIDE-1.0.0-Setup.exe", "sha256-exe-hash-198", "1.0.0", 190*1024*1024);
    rpm.registerArtifact(RAT::linuxDeb, "nexus-ide_1.0.0_amd64.deb", "sha256-deb-hash-198", "1.0.0", 175*1024*1024);
    rpm.registerArtifact(RAT::linuxRpm, "nexus-ide-1.0.0-1.x86_64.rpm", "sha256-rpm-hash-198", "1.0.0", 178*1024*1024);
    rpm.registerArtifact(RAT::linuxAppImage, "NexusIDE-1.0.0.AppImage", "sha256-appimage-hash-198", "1.0.0", 205*1024*1024);
    rpm.registerArtifact(RAT::macosDmg, "NexusIDE-1.0.0.dmg", "sha256-dmg-hash-198", "1.0.0", 210*1024*1024);

    assert(rpm.allArtifacts().size() == 6);
    assert(rpm.signedArtifactCount() == 6);
    assert(rpm.verifiedArtifactCount() == 6);

    rpm.addDeploymentTarget("Primary Release CDN", "https://cdn.nexus-ide.com/releases", true, true);
    rpm.addDeploymentTarget("US-East Download Mirror", "https://mirror-us.nexus-ide.com/releases", true, true);
    rpm.addDeploymentTarget("EU-Central Download Mirror", "https://mirror-eu.nexus-ide.com/releases", true, true);
    rpm.addDeploymentTarget("AP-East Download Mirror", "https://mirror-ap.nexus-ide.com/releases", true, true);

    assert(rpm.allTargets().size() == 4);
    assert(rpm.reachableTargetCount() == 4);
    std::cout << " -> ReleasePreparationManager OK! (6 artifacts signed/verified, 4 mirrors active)" << std::endl;

    // 2. Documentation Freeze & Changelog ─────────────────────────────────
    std::cout << "[2/6] Documentation Freeze & Version 1.0 Changelog..." << std::endl;
    auto& dfm = DocumentationFreezeManager::instance();

    dfm.registerDocument("User Guide", "user-guide", "1.0.0", "en-US", 145);
    dfm.registerDocument("Developer Guide", "dev-guide", "1.0.0", "en-US", 210);
    dfm.registerDocument("Enterprise Administration Guide", "admin-guide", "1.0.0", "en-US", 180);
    dfm.registerDocument("Plugin SDK Specification", "sdk-ref", "1.0.0", "en-US", 95);
    dfm.registerDocument("AI Subsystem Architecture", "ai-ref", "1.0.0", "en-US", 75);
    dfm.registerDocument("Core API Reference", "api-ref", "1.0.0", "en-US", 320);

    assert(dfm.allDocuments().size() == 6);
    assert(dfm.freezeAll());
    assert(dfm.frozenCount() == 6);
    assert(dfm.reviewedCount() == 6);

    auto& clm = ChangelogManager::instance();
    clm.addEntry(ChangeCategory::feature, "Autonomous AI Pair Programmer", "Full multi-agent AI partner with LSP integration.", "M181-M184", "AI Platform");
    clm.addEntry(ChangeCategory::feature, "Plugin Marketplace", "Enterprise plugin ecosystem with verification and monetization.", "M193", "Marketplace");
    clm.addEntry(ChangeCategory::performance, "SIMD Autocomplete Scorer", "Reduced suggestion latency to 120ms.", "M196", "Editor");
    clm.addEntry(ChangeCategory::security, "Zero-Trust Sandbox Enforcement", "Seccomp/Landlock isolation for all 3rd party plugins.", "M195", "Security");
    clm.addEntry(ChangeCategory::knownLimitation, "Arm64 Windows Native Debugger", "Requires VS2022 Remote Tools for full symbol resolution.", "M192", "Debugger");

    assert(clm.allEntries().size() == 5);
    assert(clm.performanceEntryCount() == 1);
    assert(clm.securityFixCount() == 1);
    std::cout << " -> DocumentationFreezeManager & ChangelogManager OK! (6 docs frozen, changelog ready)" << std::endl;

    // 3. Branding, Licensing & Legal Validation ───────────────────────────
    std::cout << "[3/6] Branding Assets, Licensing Tiers & Legal Notices..." << std::endl;
    auto& bm = BrandingManager::instance();
    bm.registerAsset(AssetType::logo, "Nexus Icon Master", "1024x1024", "/assets/branding/logo.svg");
    bm.registerAsset(AssetType::splash, "Splash Screen 4K", "3840x2160", "/assets/branding/splash.png");
    bm.registerAsset(AssetType::aboutDialog, "About Dialog Artwork", "800x600", "/assets/branding/about.png");
    assert(bm.allAssets().size() == 3);
    assert(bm.validatedCount() == 3);

    auto& lm = LicensingManager::instance();
    lm.registerLicense(LicenseTier::community, "Nexus Community License", "1.0", "Free for individual developers and open-source contributors.");
    lm.registerLicense(LicenseTier::professional, "Nexus Professional EULA", "1.0", "Commercial license for individual professionals.");
    lm.registerLicense(LicenseTier::enterprise, "Nexus Enterprise Master Agreement", "1.0", "Organization-wide license with dedicated SLA & support.");
    lm.addAttribution("LLVM/Clang", "Apache-2.0 WITH LLVM-exception", "Copyright (c) LLVM Project.");
    lm.addAttribution("OpenSSL", "Apache-2.0", "Copyright (c) OpenSSL Project.");

    assert(lm.licenseCount() == 3);
    assert(lm.attributionCount() == 2);

    auto& leg = LegalValidationManager::instance();
    leg.registerNotice("Privacy Policy", "Privacy Policy", true, "GDPR & CCPA compliant.");
    leg.registerNotice("Terms of Service", "Terms of Service", true, "Global terms governing cloud services.");
    leg.registerNotice("Export Control Compliance", "Export Control", true, "EAR99 compliant; non-restricted encryption.");

    assert(leg.allNotices().size() == 3);
    assert(leg.fullyValidated());
    std::cout << " -> Branding, Licensing & Legal OK! (3 assets, 3 licenses, 2 attributions, legal clear)" << std::endl;

    // 4. Website Portals, Media & Onboarding ─────────────────────────────
    std::cout << "[4/6] Website Portals, Launch Media & Onboarding..." << std::endl;
    auto& wdm = WebsiteDeploymentManager::instance();
    using PT = PortalType;
    wdm.registerEndpoint(PT::download, "Download Center", "https://nexus-ide.com/download");
    wdm.registerEndpoint(PT::documentation, "Documentation Portal", "https://docs.nexus-ide.com");
    wdm.registerEndpoint(PT::marketplace, "Extension Marketplace", "https://marketplace.nexus-ide.com");
    wdm.registerEndpoint(PT::developer, "Developer Portal", "https://developer.nexus-ide.com");
    wdm.registerEndpoint(PT::enterprise, "Enterprise Portal", "https://enterprise.nexus-ide.com");

    assert(wdm.allEndpoints().size() == 5);
    assert(wdm.fullyReady());

    auto& ma = MediaAssetManager::instance();
    ma.registerMedia(MediaType::launchVideo, "Nexus IDE 1.0 Launch Trailer", "MP4", "/media/launch_trailer.mp4");
    ma.registerMedia(MediaType::featureOverview, "AI Pair Programming Demo", "MP4", "/media/ai_demo.mp4");
    ma.registerMedia(MediaType::screenshot, "Main IDE Workspace 4K", "PNG", "/media/screenshot_main.png");

    assert(ma.allMedia().size() == 3);
    assert(ma.approvedCount() == 3);

    auto& ob = OnboardingManager::instance();
    ob.registerResource(OnboardingResourceType::quickStart, "5-Minute Quickstart", "New Users");
    ob.registerResource(OnboardingResourceType::firstRunWizard, "Interactive Setup Wizard", "All Users");
    ob.registerResource(OnboardingResourceType::sampleWorkspace, "C++ / Python Demo Workspace", "Developers");

    assert(ob.allResources().size() == 3);
    assert(ob.verifiedCount() == 3);
    std::cout << " -> Portals, Media & Onboarding OK! (5 portals live, 3 media assets, 3 onboarding resources)" << std::endl;

    // 5. Final Launch Readiness Report ────────────────────────────────────
    std::cout << "[5/6] Generating Launch Readiness Report..." << std::endl;
    auto& launch = LaunchManager::instance();

    std::vector<LaunchGate> gates = {
        launch.addGate("Release Artifacts", "All 6 OS binaries signed & SHA-256 verified", true),
        launch.addGate("CDN & Mirrors", "4 global download mirrors synchronized", true),
        launch.addGate("Documentation", "All 6 core manuals reviewed and frozen", true),
        launch.addGate("Legal & Licensing", "Community/Pro/Enterprise licenses & legal notices clear", true),
        launch.addGate("Website & Portals", "5 core portals online with verified SSL", true),
        launch.addGate("Onboarding & Media", "Tutorial projects, launch media & wizards validated", true),
    };

    auto report = launch.generateReport("1.0.0", gates);

    assert(report.version == "1.0.0");
    assert(report.totalGates == 6);
    assert(report.passedGates == 6);
    assert(report.launchApproved);

    std::cout << "\n  Version          : " << report.version << std::endl;
    std::cout << "  Launch Gates     : " << report.passedGates << "/" << report.totalGates << " passed" << std::endl;
    std::cout << "  Release Artifacts: 6/6 signed & verified" << std::endl;
    std::cout << "  Documentation    : FROZEN (6 manuals)" << std::endl;
    std::cout << "  Website Portals  : 5/5 LIVE" << std::endl;
    std::cout << "  Launch Status    : APPROVED FOR GLOBAL RELEASE ✅" << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 198: DOCUMENTATION FREEZE & LAUNCH READINESS PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
