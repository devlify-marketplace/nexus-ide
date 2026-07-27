#include <iostream>
#include <cassert>
#include <cmath>
#include <algorithm>
#include "nexus/release/package_manager.hpp"
#include "nexus/release/signing_distribution_manager.hpp"
#include "nexus/release/installer_manager.hpp"
#include "nexus/release/auto_update_manager.hpp"
#include "nexus/release/repository_mirror_manager.hpp"

using namespace nexus::release;

int main() {
    std::cout << "=== Nexus IDE Milestone 192: Distribution Platform ===" << std::endl;

    // Re-usable: create two test artifacts (Windows MSI, Linux AppImage)
    auto& pm = PackageManager::instance();
    auto winArt = pm.createArtifact("nexus-ide", "1.0.0",
                                     TargetPlatform::windows, PackageFormat::msi,
                                     ReleaseChannel::stable, "dist/win/nexus-ide-1.0.0.msi");
    auto linArt = pm.createArtifact("nexus-ide", "1.0.0",
                                     TargetPlatform::linux,   PackageFormat::appImage,
                                     ReleaseChannel::stable, "dist/linux/nexus-ide-1.0.0.AppImage");
    auto macArt = pm.createArtifact("nexus-ide", "1.0.0",
                                     TargetPlatform::macos,   PackageFormat::dmg,
                                     ReleaseChannel::stable, "dist/macos/nexus-ide-1.0.0.dmg");
    auto betaArt = pm.createArtifact("nexus-ide", "1.1.0-beta",
                                      TargetPlatform::linux,  PackageFormat::appImage,
                                      ReleaseChannel::beta,   "dist/linux/nexus-ide-1.1.0-beta.AppImage");

    // 1. InstallerManager ────────────────────────────────────────────────
    std::cout << "[1/4] Testing InstallerManager (silent/normal/repair + uninstall)..." << std::endl;
    auto& im = InstallerManager::instance();

    // Normal install — Windows MSI
    auto recWin = im.install(winArt, InstallMode::normal, "C:/Program Files/Nexus IDE");
    assert(!recWin.recordId.empty());
    assert(recWin.status           == InstallStatus::inProgress);
    assert(recWin.platform         == TargetPlatform::windows);
    assert(recWin.format           == PackageFormat::msi);
    assert(recWin.installedVersion == "1.0.0");

    assert(im.completeInstall(recWin.recordId));
    assert(im.findRecord(recWin.recordId)->status == InstallStatus::succeeded);
    assert(im.findRecord(recWin.recordId)->durationMs == 1800);

    // Silent install — Linux AppImage
    auto recLin = im.install(linArt, InstallMode::silent, "/opt/nexus-ide");
    assert(im.completeInstall(recLin.recordId));
    assert(im.succeededCount() == 2);

    // Repair install — macOS DMG
    auto recMac = im.install(macArt, InstallMode::repair, "/Applications/NexusIDE.app");
    assert(im.failInstall(recMac.recordId));
    assert(im.findRecord(recMac.recordId)->status == InstallStatus::failed);
    assert(im.succeededCount() == 2); // still 2

    // Uninstall a succeeded record
    assert(im.uninstall(recWin.recordId));
    assert(im.findRecord(recWin.recordId)->status == InstallStatus::rolledBack);
    // Cannot uninstall a failed record
    assert(!im.uninstall(recMac.recordId));

    assert(im.allRecords().size() == 3);
    assert(im.findRecord("inst-nonexistent") == nullptr);

    std::cout << " -> InstallerManager OK! (Win MSI silent+complete, Linux AppImage, macOS fail, uninstall)" << std::endl;

    // 2. AutoUpdateManager ───────────────────────────────────────────────
    std::cout << "[2/4] Testing AutoUpdateManager (check/download/apply/rollback)..." << std::endl;
    auto& aum = AutoUpdateManager::instance();

    // No-op check — same version
    auto noOp = aum.checkForUpdate("1.0.0", "1.0.0", ReleaseChannel::stable);
    assert(noOp.status == UpdateStatus::idle);

    // Full update: 1.0.0 → 1.1.0
    auto upd = aum.checkForUpdate("1.0.0", "1.1.0", ReleaseChannel::stable);
    assert(upd.status     == UpdateStatus::available);
    assert(upd.fromVersion == "1.0.0");
    assert(upd.toVersion   == "1.1.0");
    assert(!upd.rollbackAvailable);

    assert(aum.startDownload(upd.updateId, 85 * 1024 * 1024, UpdateType::full));
    assert(aum.findUpdate(upd.updateId)->status       == UpdateStatus::downloading);
    assert(aum.findUpdate(upd.updateId)->downloadedBytes == 85 * 1024 * 1024);

    assert(aum.applyUpdate(upd.updateId));
    assert(aum.findUpdate(upd.updateId)->status          == UpdateStatus::succeeded);
    assert(aum.findUpdate(upd.updateId)->rollbackAvailable);
    assert(aum.findUpdate(upd.updateId)->durationMs      == 420);

    // Rollback to 1.0.0
    auto rb = aum.rollback(upd.updateId);
    assert(rb.succeeded);
    assert(rb.restoredVersion == "1.0.0");
    assert(rb.durationMs      == 180);
    assert(aum.findUpdate(upd.updateId)->status == UpdateStatus::rolledBack);

    // Delta update: 1.1.0 → 1.1.1
    auto delta = aum.checkForUpdate("1.1.0", "1.1.1", ReleaseChannel::beta);
    assert(aum.startDownload(delta.updateId, 8 * 1024 * 1024, UpdateType::delta));
    assert(aum.findUpdate(delta.updateId)->type == UpdateType::delta);
    assert(aum.applyUpdate(delta.updateId));

    // Failed update
    auto failed = aum.checkForUpdate("1.0.0", "2.0.0-nightly", ReleaseChannel::stable);
    assert(aum.startDownload(failed.updateId, 100 * 1024 * 1024));
    assert(aum.failUpdate(failed.updateId));
    assert(aum.findUpdate(failed.updateId)->status == UpdateStatus::failed);

    // Rollback of non-rollback-available record returns failed record
    auto rbFail = aum.rollback(failed.updateId);
    assert(!rbFail.succeeded);

    assert(aum.allUpdates().size()   == 4);
    assert(aum.allRollbacks().size() == 2);

    std::cout << " -> AutoUpdateManager OK! (check/full/delta/apply/rollback/fail)" << std::endl;

    // 3. ReleaseChannelManager + RepositoryManager + IntegrityValidator ──
    std::cout << "[3/4] Testing ChannelManager / RepositoryManager / IntegrityValidator..." << std::endl;
    auto& rcm = ReleaseChannelManager::instance();

    // Register all 6 channels
    auto stableCh  = rcm.registerChannel(ExtendedChannel::stable,   "1.0.0", "https://nexus.io/feed/stable");
    auto ltsCh     = rcm.registerChannel(ExtendedChannel::lts,      "1.0.0", "https://nexus.io/feed/lts");
    auto betaCh    = rcm.registerChannel(ExtendedChannel::beta,      "1.1.0-beta", "https://nexus.io/feed/beta");
    auto previewCh = rcm.registerChannel(ExtendedChannel::preview,   "1.2.0-preview", "https://nexus.io/feed/preview");
    auto nightlyCh = rcm.registerChannel(ExtendedChannel::nightly,   "nightly-20260727", "https://nexus.io/feed/nightly");
    auto internalCh = rcm.registerChannel(ExtendedChannel::internal, "dev-build", "https://internal.nexus.io/feed",
                                           true /*requiresApproval*/);

    assert(rcm.allChannels().size() == 6);
    assert(rcm.findChannel(ExtendedChannel::lts)->latestVersion == "1.0.0");
    assert(rcm.findChannel(ExtendedChannel::internal)->requiresApproval);
    assert(!rcm.findChannel(ExtendedChannel::stable)->requiresApproval);

    assert(rcm.deactivateChannel(nightlyCh.channelId));
    assert(!rcm.findChannel(ExtendedChannel::nightly)->active);

    // Mirrors
    auto& repo = RepositoryManager::instance();
    auto m1 = repo.addMirror("US-East CDN",     "us-east",     "https://us-east.cdn.nexus.io", 12.0);
    auto m2 = repo.addMirror("EU-West CDN",     "eu-west",     "https://eu-west.cdn.nexus.io", 28.0);
    auto m3 = repo.addMirror("APAC CDN",        "apac",        "https://apac.cdn.nexus.io",    45.0);
    auto m4 = repo.addMirror("SA Mirror",       "sa",          "https://sa.mirror.nexus.io",   80.0);

    assert(repo.allMirrors().size()  == 4);
    assert(repo.healthyMirrorCount() == 4);

    // Best mirror — no preference → lowest latency (us-east, 12ms)
    auto* best = repo.bestMirror();
    assert(best != nullptr);
    assert(best->region == "us-east");

    // Prefer EU
    auto* euBest = repo.bestMirror("eu-west");
    assert(euBest != nullptr && euBest->region == "eu-west");

    // Degrade us-east → best should fall to eu-west
    assert(repo.markMirrorDegraded(m1.mirrorId));
    assert(repo.healthyMirrorCount() == 3);
    auto* bestAfterDegrade = repo.bestMirror();
    assert(bestAfterDegrade->region == "eu-west");

    // Take SA offline then restore
    assert(repo.markMirrorOffline(m4.mirrorId));
    assert(repo.healthyMirrorCount() == 2);
    assert(repo.markMirrorHealthy(m4.mirrorId));
    assert(repo.healthyMirrorCount() == 3);

    // Integrity validator
    auto& iv = IntegrityValidator::instance();
    const std::string goodHash = "a1b2c3d4e5f6" + std::string(52, '0');
    const std::string badHash  = "deadbeef0000" + std::string(52, '0');

    auto ok     = iv.validate("art-001", goodHash, goodHash, HashAlgorithm::sha256);
    auto tamper = iv.validate("art-002", badHash,  goodHash, HashAlgorithm::sha512);
    auto ok512  = iv.validate("art-003", goodHash, goodHash, HashAlgorithm::sha512);

    assert(ok.valid && !ok.tamperDetected);
    assert(!tamper.valid && tamper.tamperDetected);
    assert(ok512.valid && ok512.algorithm == HashAlgorithm::sha512);

    assert(!iv.isTampered("art-001"));
    assert(iv.isTampered("art-002"));
    assert(!iv.isTampered("art-003"));
    assert(!iv.isTampered("art-unknown")); // not found → false

    assert(iv.allResults().size() == 3);

    std::cout << " -> ReleaseChannelManager OK! (6 channels; stable/lts/beta/preview/nightly/internal)" << std::endl;
    std::cout << " -> RepositoryManager OK! (4 mirrors; latency-based best-mirror; degrade/offline/restore)" << std::endl;
    std::cout << " -> IntegrityValidator OK! (SHA-256/SHA-512; tamper detection)" << std::endl;

    // 4. End-to-end: publish → install → update → rollback ───────────────
    std::cout << "[4/4] End-to-end integration: publish → install → update → rollback..." << std::endl;

    // Sign & distribute beta artifact
    auto& sm = SigningManager::instance();
    auto& dm = DistributionManager::instance();
    sm.signArtifact(betaArt);
    auto betaDist = dm.publish(betaArt, "https://cdn.nexus.io/releases");
    assert(betaDist.published);
    assert(betaDist.cdnUrl.find("beta") != std::string::npos);

    // Integrity-check the just-signed artifact
    auto e2eCheck = iv.validate(betaArt.artifactId,
                                 betaArt.sha256, betaArt.sha256);
    assert(e2eCheck.valid);

    // Install
    auto e2eRec = im.install(betaArt, InstallMode::silent, "/opt/nexus-ide-beta");
    assert(im.completeInstall(e2eRec.recordId));

    // Upgrade check: 1.0.0 → 1.1.0-beta via beta channel
    auto e2eUpd = aum.checkForUpdate("1.0.0", "1.1.0-beta", ReleaseChannel::beta);
    assert(e2eUpd.status == UpdateStatus::available);
    aum.startDownload(e2eUpd.updateId, 20 * 1024 * 1024, UpdateType::delta);
    aum.applyUpdate(e2eUpd.updateId);
    assert(aum.findUpdate(e2eUpd.updateId)->status == UpdateStatus::succeeded);

    // Rollback
    auto e2eRb = aum.rollback(e2eUpd.updateId);
    assert(e2eRb.succeeded && e2eRb.restoredVersion == "1.0.0");

    std::cout << " -> End-to-end OK! (sign → distribute → integrity → install → delta-update → rollback)" << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 192: DISTRIBUTION PLATFORM PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;
    return 0;
}
