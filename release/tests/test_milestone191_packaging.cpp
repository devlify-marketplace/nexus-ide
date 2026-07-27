#include <iostream>
#include <cassert>
#include <algorithm>
#include "nexus/release/package_manager.hpp"
#include "nexus/release/signing_distribution_manager.hpp"
#include "nexus/release/manifest_validator.hpp"

using namespace nexus::release;

int main() {
    std::cout << "=== Nexus IDE Milestone 191: Packaging & Distribution Platform ===" << std::endl;

    // 1. PackageManager — create all platform artifacts ───────────────────
    std::cout << "[1/4] Testing PackageManager (Windows / Linux / macOS artifacts)..." << std::endl;
    auto& pm = PackageManager::instance();

    // Windows
    auto winMsi = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::windows,
                                     PackageFormat::msi,         ReleaseChannel::stable,
                                     "dist/windows/nexus-ide-1.0.0.msi");
    auto winExe = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::windows,
                                     PackageFormat::exe,         ReleaseChannel::stable,
                                     "dist/windows/nexus-ide-1.0.0.exe");
    auto winZip = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::windows,
                                     PackageFormat::portableZip, ReleaseChannel::stable,
                                     "dist/windows/nexus-ide-1.0.0-portable.zip");
    // Linux
    auto linuxAppImage = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::linux,
                                            PackageFormat::appImage, ReleaseChannel::stable,
                                            "dist/linux/nexus-ide-1.0.0.AppImage");
    auto linuxDeb      = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::linux,
                                            PackageFormat::deb,      ReleaseChannel::stable,
                                            "dist/linux/nexus-ide_1.0.0_amd64.deb");
    auto linuxRpm      = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::linux,
                                            PackageFormat::rpm,      ReleaseChannel::stable,
                                            "dist/linux/nexus-ide-1.0.0.x86_64.rpm");
    auto linuxSnap     = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::linux,
                                            PackageFormat::snap,     ReleaseChannel::beta,
                                            "dist/linux/nexus-ide-1.0.0.snap");
    // macOS
    auto macDmg = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::macos,
                                     PackageFormat::dmg,           ReleaseChannel::stable,
                                     "dist/macos/nexus-ide-1.0.0.dmg");
    auto macPkg = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::macos,
                                     PackageFormat::pkg,           ReleaseChannel::stable,
                                     "dist/macos/nexus-ide-1.0.0.pkg");
    auto macUniversal = pm.createArtifact("nexus-ide", "1.0.0", TargetPlatform::macos,
                                           PackageFormat::universalBinary, ReleaseChannel::stable,
                                           "dist/macos/nexus-ide-1.0.0-universal.dmg");

    assert(pm.allArtifacts().size() == 10);
    assert(pm.artifactsForPlatform(TargetPlatform::windows).size() == 3);
    assert(pm.artifactsForPlatform(TargetPlatform::linux).size()   == 4);
    assert(pm.artifactsForPlatform(TargetPlatform::macos).size()   == 3);

    auto stableArtifacts = pm.artifactsForChannel(ReleaseChannel::stable);
    auto betaArtifacts   = pm.artifactsForChannel(ReleaseChannel::beta);
    assert(stableArtifacts.size() == 9);
    assert(betaArtifacts.size()   == 1); // linuxSnap

    assert(pm.findArtifact(winMsi.artifactId)       != nullptr);
    assert(pm.findArtifact("art-nonexistent")        == nullptr);

    // Label helpers
    assert(PackageManager::platformLabel(TargetPlatform::windows) == "Windows");
    assert(PackageManager::formatLabel(PackageFormat::appImage)    == "AppImage");
    assert(PackageManager::channelLabel(ReleaseChannel::stable)    == "stable");

    std::cout << " -> PackageManager OK! (10 artifacts: 3 Win / 4 Linux / 3 macOS)" << std::endl;

    // 2. SigningManager — sign all stable artifacts ───────────────────────
    std::cout << "[2/4] Testing SigningManager (sign + verify integrity)..." << std::endl;
    auto& sm = SigningManager::instance();

    // Sign all stable artifacts
    std::vector<Artifact*> toSign;
    for (auto& a : const_cast<std::vector<Artifact>&>(pm.allArtifacts()))
        if (a.channel == ReleaseChannel::stable) toSign.push_back(&a);

    assert(toSign.size() == 9);
    std::vector<SigningRecord> signedRecords;
    for (auto* a : toSign) signedRecords.push_back(sm.signArtifact(*a));

    assert(sm.allRecords().size() == 9);
    for (const auto& r : signedRecords) {
        assert(r.integrityOk);
        assert(!r.sha256.empty());
        assert(r.sha256.length() == 64);
    }

    // Verify — correct SHA-256 passes, wrong fails
    const auto& rec0 = signedRecords[0];
    assert(sm.verifyArtifact(rec0.artifactId, rec0.sha256));
    assert(!sm.verifyArtifact(rec0.artifactId, "deadbeef"));
    assert(!sm.verifyArtifact("art-nonexistent", rec0.sha256));

    // Signed flag propagated on the artifact
    for (const auto& a : pm.allArtifacts()) {
        if (a.channel == ReleaseChannel::stable) {
            assert(a.signed_);
            assert(!a.sha256.empty());
        }
    }

    std::cout << " -> SigningManager OK! (9 signed; SHA-256 64-char; verify pass/fail)" << std::endl;

    // 3. ManifestGenerator + ReleaseValidator ─────────────────────────────
    std::cout << "[3/4] Testing ManifestGenerator & ReleaseValidator..." << std::endl;
    auto& mg  = ManifestGenerator::instance();
    auto& rv  = ReleaseValidator::instance();

    const std::string cdnBase = "https://cdn.nexus.io/releases";

    // Build the stable-only artifact list for the manifest
    std::vector<Artifact> stableList;
    for (const auto& a : pm.allArtifacts())
        if (a.channel == ReleaseChannel::stable) stableList.push_back(a);

    auto manifest = mg.generate("1.0.0", "2026-07-26",
                                 ReleaseChannel::stable, stableList, cdnBase);

    assert(manifest.version              == "1.0.0");
    assert(manifest.releaseDate          == "2026-07-26");
    assert(manifest.channel              == "stable");
    assert(manifest.signed_);
    assert(!manifest.manifestSha256.empty());
    assert(manifest.entries.size()       == 9);
    assert(mg.allManifests().size()      == 1);

    // Every entry has download URL and SHA-256
    for (const auto& e : manifest.entries) {
        assert(!e.downloadUrl.empty());
        assert(!e.sha256.empty());
        assert(e.downloadUrl.find(cdnBase) != std::string::npos);
    }

    // Validate the release
    auto valReport = rv.validateRelease("1.0.0", manifest, stableList);
    assert(valReport.totalChecks   == 10);
    assert(valReport.passedChecks  == 10);
    assert(valReport.readyForRelease);

    for (const auto& c : valReport.checks) assert(c.passed);

    std::cout << " -> ManifestGenerator OK! (manifest v1.0.0, 9 entries, signed)" << std::endl;
    std::cout << " -> ReleaseValidator OK! (10/10 checks passed)" << std::endl;

    // 4. DistributionManager ──────────────────────────────────────────────
    std::cout << "[4/4] Testing DistributionManager (CDN publish)..." << std::endl;
    auto& dm = DistributionManager::instance();

    for (const auto& a : stableList)
        dm.publish(a, cdnBase);

    // Also publish the beta snap
    dm.publish(linuxSnap, cdnBase);

    assert(dm.allEntries().size()                          == 10);
    assert(dm.entriesForChannel(ReleaseChannel::stable).size() == 9);
    assert(dm.entriesForChannel(ReleaseChannel::beta).size()   == 1);

    for (const auto& e : dm.allEntries()) {
        assert(e.published);
        assert(!e.cdnUrl.empty());
        assert(e.cdnUrl.find("nexus-ide") != std::string::npos);
    }

    const auto& snap = dm.entriesForChannel(ReleaseChannel::beta).front();
    assert(snap.cdnUrl.find("beta") != std::string::npos);

    std::cout << " -> DistributionManager OK! (9 stable + 1 beta published to CDN)" << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 191: PACKAGING & DISTRIBUTION PLATFORM PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;
    return 0;
}
