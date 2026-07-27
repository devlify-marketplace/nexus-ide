#include <iostream>
#include <cassert>
#include <cmath>
#include "nexus/marketplace/marketplace_manager.hpp"
#include "nexus/marketplace/marketplace_search_engine.hpp"
#include "nexus/marketplace/theme_language_manager.hpp"
#include "nexus/marketplace/marketplace_security_analytics.hpp"

using namespace nexus::marketplace;

int main() {
    std::cout << "=== Nexus IDE Milestone 193: Marketplace Platform ===" << std::endl;

    // 1. MarketplaceManager — publish / install / lifecycle ───────────────
    std::cout << "[1/4] Testing MarketplaceManager (publish/install/disable/update/rollback)..." << std::endl;
    auto& mm = MarketplaceManager::instance();

    // Publish diverse extension types
    auto ext1 = mm.publish("NexusGit",    "pub-alice", PublisherTier::verified,
                            ExtensionType::plugin, PricingModel::free, "2.0.0",
                            "Full-featured Git integration for Nexus IDE",
                            {"git","vcs","source-control"});
    auto ext2 = mm.publish("DeepDark Pro","pub-bob",   PublisherTier::enterprise,
                            ExtensionType::theme,  PricingModel::paid, "1.3.0",
                            "Premium dark theme with icon pack",
                            {"dark","premium","icons"}, 4.99);
    auto ext3 = mm.publish("RustPack",   "pub-nexus", PublisherTier::official,
                            ExtensionType::languagePack, PricingModel::free, "3.1.0",
                            "Complete Rust language support: LSP, debugger, formatter",
                            {"rust","lsp","debug"});
    auto ext4 = mm.publish("CodeReviewAI","pub-alice", PublisherTier::verified,
                            ExtensionType::aiAgent, PricingModel::subscription, "1.0.0",
                            "AI-powered automated code review agent",
                            {"ai","review","automation"}, 9.99);
    auto ext5 = mm.publish("ReactSnippets","pub-charlie", PublisherTier::community,
                            ExtensionType::snippet, PricingModel::free, "4.2.0",
                            "500+ React and TypeScript snippets",
                            {"react","typescript","snippets"});

    assert(mm.catalog().size() == 5);

    // Install lifecycle
    assert(mm.installExtension(ext1.extensionId));
    assert(mm.findExtension(ext1.extensionId)->status == ExtensionStatus::active);
    assert(mm.findExtension(ext1.extensionId)->downloads == 1);

    assert(mm.installExtension(ext2.extensionId));
    assert(mm.installExtension(ext3.extensionId));
    assert(mm.installExtension(ext4.extensionId));
    assert(mm.installedCount() == 4);

    // Cannot install already-active extension
    assert(!mm.installExtension(ext1.extensionId));

    // Disable / enable
    assert(mm.disableExtension(ext4.extensionId));
    assert(mm.findExtension(ext4.extensionId)->status == ExtensionStatus::disabled);
    assert(!mm.disableExtension(ext4.extensionId)); // already disabled
    assert(mm.enableExtension(ext4.extensionId));
    assert(mm.findExtension(ext4.extensionId)->status == ExtensionStatus::active);

    // Update + rollback
    assert(mm.updateExtension(ext1.extensionId, "2.1.0"));
    assert(mm.findExtension(ext1.extensionId)->version == "2.1.0");
    assert(mm.rollbackExtension(ext1.extensionId, "2.0.0"));
    assert(mm.findExtension(ext1.extensionId)->version == "2.0.0");

    // Remove
    assert(mm.removeExtension(ext3.extensionId));
    assert(mm.findExtension(ext3.extensionId)->status == ExtensionStatus::removed);
    assert(!mm.removeExtension(ext3.extensionId)); // already removed

    // byType / byPublisher
    assert(mm.byType(ExtensionType::plugin).size()      == 1);
    assert(mm.byPublisher("pub-alice").size()            == 2);
    assert(mm.findExtension("ext-nonexistent")           == nullptr);

    // Set ratings for topRated / trending tests
    const_cast<ExtensionRecord*>(mm.findExtension(ext1.extensionId))->rating    = 4.9;
    const_cast<ExtensionRecord*>(mm.findExtension(ext1.extensionId))->downloads = 50000;
    const_cast<ExtensionRecord*>(mm.findExtension(ext2.extensionId))->rating    = 4.7;
    const_cast<ExtensionRecord*>(mm.findExtension(ext2.extensionId))->downloads = 12000;
    const_cast<ExtensionRecord*>(mm.findExtension(ext4.extensionId))->rating    = 4.5;
    const_cast<ExtensionRecord*>(mm.findExtension(ext4.extensionId))->downloads = 8000;

    auto top3 = mm.topRated(3);
    assert(top3.size() == 3);
    assert(top3[0].rating >= top3[1].rating);

    auto trend3 = mm.trending(3);
    assert(trend3.size() == 3);
    assert(trend3[0].downloads >= trend3[1].downloads);

    std::cout << " -> MarketplaceManager OK! (publish/install/disable/enable/update/rollback/remove/topRated/trending)" << std::endl;

    // 2. MarketplaceSearchEngine ──────────────────────────────────────────
    std::cout << "[2/4] Testing MarketplaceSearchEngine (full-text / filters / recommend / featured)..." << std::endl;
    auto& se = MarketplaceSearchEngine::instance();

    // Full-text search "git"
    SearchFilter f1;
    f1.query = "git";
    auto r1 = se.search(mm.catalog(), f1);
    assert(r1.totalFound >= 1);
    assert(r1.searchTimeMs > 0.0);
    assert(r1.matches[0].name == "NexusGit");

    // Filter by type = aiAgent
    SearchFilter f2;
    f2.filterByType = true;
    f2.type = ExtensionType::aiAgent;
    auto r2 = se.search(mm.catalog(), f2);
    assert(r2.totalFound == 1);
    assert(r2.matches[0].name == "CodeReviewAI");

    // Filter by pricing = free
    SearchFilter f3;
    f3.filterByPricing = true;
    f3.pricingModel = PricingModel::free;
    auto r3 = se.search(mm.catalog(), f3);
    assert(r3.totalFound == 3); // ext1 + ext3 + ext5

    // Filter by tag "premium"
    SearchFilter f4;
    f4.tag = "premium";
    auto r4 = se.search(mm.catalog(), f4);
    assert(r4.totalFound == 1 && r4.matches[0].name == "DeepDark Pro");

    // Min rating filter
    SearchFilter f5;
    f5.minRating = 4.6;
    auto r5 = se.search(mm.catalog(), f5);
    assert(r5.totalFound == 2); // ext1 (4.9) + ext2 (4.7)

    // Verified+ publisher tier filter
    SearchFilter f6;
    f6.filterByTier = true;
    f6.minTier = PublisherTier::verified;
    auto r6 = se.search(mm.catalog(), f6);
    // verified(ext1, ext4) + enterprise(ext2) + official(ext3) = 4
    assert(r6.totalFound == 4);

    // maxResults cap
    SearchFilter f7;
    f7.maxResults = 2;
    auto r7 = se.search(mm.catalog(), f7);
    assert(r7.matches.size() <= 2);

    // Recommendations — exclude ext1 (already installed)
    auto recs = se.recommend(mm.catalog(), {ext1.extensionId}, 3);
    assert(!recs.empty() && recs.size() <= 3);
    for (const auto& rec : recs)
        assert(rec.extensionId != ext1.extensionId);

    // Featured — verified/enterprise/official with rating >= 4.0
    auto feat = se.featured(mm.catalog(), 5);
    assert(!feat.empty());
    for (const auto& f : feat)
        assert(f.publisherTier >= PublisherTier::verified && f.rating >= 4.0);

    std::cout << " -> MarketplaceSearchEngine OK! (text/type/pricing/tag/rating/tier/maxResults/recommend/featured)" << std::endl;

    // 3. ThemeManager + LanguagePackManager ───────────────────────────────
    std::cout << "[3/4] Testing ThemeManager & LanguagePackManager..." << std::endl;
    auto& tm = ThemeManager::instance();
    auto& lm = LanguagePackManager::instance();

    // Themes
    auto t1 = tm.registerTheme("Tokyo Night",  "pub-tokyo",  ThemeVariant::dark,
                                "#7AA2F7", "#1A1B26", true, true);
    auto t2 = tm.registerTheme("Solarized",    "pub-sol",    ThemeVariant::light,
                                "#268BD2", "#FDF6E3", false, false);
    auto t3 = tm.registerTheme("High Contrast","pub-a11y",   ThemeVariant::highContrast,
                                "#FFFFFF", "#000000");

    assert(tm.allThemes().size() == 3);
    assert(tm.activeTheme() == nullptr); // nothing active yet

    assert(tm.activateTheme(t1.themeId));
    assert(tm.activeTheme() != nullptr);
    assert(tm.activeTheme()->name == "Tokyo Night");

    // Activating another deactivates previous
    assert(tm.activateTheme(t2.themeId));
    assert(tm.activeTheme()->name == "Solarized");
    assert(!tm.findTheme(t1.themeId)->active);

    assert(tm.deactivateTheme(t2.themeId));
    assert(tm.activeTheme() == nullptr);
    assert(!tm.deactivateTheme(t2.themeId)); // already inactive

    auto darks = tm.byVariant(ThemeVariant::dark);
    assert(darks.size() == 1 && darks[0].name == "Tokyo Night");
    assert(darks[0].includesIconPack && darks[0].includesFonts);

    // Language packs
    auto rust = lm.registerPack("Rust", "pub-nexus", "1.80.0",
        {LanguagePackFeature::syntaxHighlighting, LanguagePackFeature::lsp,
         LanguagePackFeature::debugAdapter, LanguagePackFeature::formatter});
    auto go   = lm.registerPack("Go",   "pub-go",   "1.22.0",
        {LanguagePackFeature::syntaxHighlighting, LanguagePackFeature::lsp,
         LanguagePackFeature::linter});
    auto py   = lm.registerPack("Python","pub-py",  "3.12.0",
        {LanguagePackFeature::syntaxHighlighting, LanguagePackFeature::lsp,
         LanguagePackFeature::debugAdapter, LanguagePackFeature::linter,
         LanguagePackFeature::formatter});

    assert(lm.allPacks().size() == 3);
    assert(lm.installedPacks().empty());

    assert(lm.installPack(rust.packId));
    assert(lm.installPack(go.packId));
    assert(!lm.installPack(rust.packId)); // already installed
    assert(lm.installedPacks().size() == 2);
    assert(lm.findPack(rust.packId)->downloads == 1);

    assert(lm.uninstallPack(go.packId));
    assert(lm.installedPacks().size() == 1);
    assert(!lm.uninstallPack(go.packId)); // not installed

    assert(lm.findPack(rust.packId)->features.size() == 4);
    assert(lm.findPack("lang-nonexistent") == nullptr);

    std::cout << " -> ThemeManager OK! (3 themes; activate/deactivate; variant filter)" << std::endl;
    std::cout << " -> LanguagePackManager OK! (Rust/Go/Python; install/uninstall; feature list)" << std::endl;

    // 4. Security + Analytics ─────────────────────────────────────────────
    std::cout << "[4/4] Testing MarketplaceSecurityManager & MarketplaceAnalytics..." << std::endl;
    auto& sec  = MarketplaceSecurityManager::instance();
    auto& anl  = MarketplaceAnalytics::instance();

    // Publisher verification
    auto pubAlice = sec.verifyPublisher("pub-alice", true,  true,  PublisherTier::verified);
    auto pubBob   = sec.verifyPublisher("pub-bob",   true,  true,  PublisherTier::enterprise);
    auto pubBad   = sec.verifyPublisher("pub-bad",   false, false, PublisherTier::community);

    assert(pubAlice.identityVerified && pubAlice.codeSigningValid);
    assert(!pubBad.identityVerified);
    assert(sec.findPublisher("pub-alice")->tier == PublisherTier::verified);

    // Clean extension scan — auto-approved
    auto scan1 = sec.scanExtension(ext1.extensionId, SecurityScanResult::clean, true,
                                    {PermissionLevel::readOnly, PermissionLevel::network});
    assert(scan1.approved);
    assert(scan1.signatureValid);
    assert(scan1.permissionsValid); // no system permission

    // Malware extension — rejected
    auto scan2 = sec.scanExtension("ext-malware", SecurityScanResult::malware, false,
                                    {PermissionLevel::system});
    assert(!scan2.approved);
    assert(!scan2.signatureValid);
    assert(!scan2.permissionsValid); // system permission denied

    // System-permission extension — invalid
    auto scan3 = sec.scanExtension("ext-sys", SecurityScanResult::clean, true,
                                    {PermissionLevel::readWrite, PermissionLevel::system});
    assert(!scan3.permissionsValid);
    assert(!scan3.approved); // permissionsValid = false blocks approval

    // Manual approve/reject
    assert(sec.approveExtension("ext-sys"));
    assert(sec.findReport("ext-sys")->approved);
    assert(sec.rejectExtension("ext-sys"));
    assert(!sec.findReport("ext-sys")->approved);
    assert(!sec.approveExtension("ext-ghost")); // not found

    assert(sec.allReports().size() == 3);

    // Analytics
    auto a1 = anl.recordEvent(ext1.extensionId, 5000, 4200, 380, 4.9, 0.0);
    assert(a1.totalDownloads  == 5000);
    assert(a1.activeInstalls  == 4200);
    assert(a1.averageRating   == 4.9);
    assert(a1.revenueUsd      == 0.0);

    // Accumulate downloads across two recordEvent calls
    auto a2 = anl.recordEvent(ext1.extensionId, 1500, 4200, 400, 4.9, 0.0);
    assert(anl.analyticsFor(ext1.extensionId)->totalDownloads == 6500);

    // Paid extension revenue
    auto a3 = anl.recordEvent(ext2.extensionId, 2000, 1800, 120, 4.7, 9980.0);
    assert(std::abs(anl.analyticsFor(ext2.extensionId)->revenueUsd - 9980.0) < 0.01);

    // Reviews
    auto rev1 = anl.submitReview(ext1.extensionId, "user-001", 5.0,
                                  "Best Git plugin ever!", true);
    auto rev2 = anl.submitReview(ext1.extensionId, "user-002", 4.0,
                                  "Great but needs better merge UI", false);
    auto rev3 = anl.submitReview(ext2.extensionId, "user-003", 5.0,
                                  "Tokyo Night fans will love this", true);

    assert(anl.allReviews().size() == 3);
    assert(anl.reviewsFor(ext1.extensionId).size() == 2);
    assert(anl.analyticsFor(ext1.extensionId)->reviewCount == 2);
    assert(anl.analyticsFor(ext2.extensionId)->reviewCount == 1);

    const double avgRating = anl.averageRatingFor(ext1.extensionId);
    assert(std::abs(avgRating - 4.5) < 0.01); // (5+4)/2

    assert(rev1.verifiedPurchase);
    assert(!rev2.verifiedPurchase);
    assert(anl.analyticsFor("ext-unknown") == nullptr);

    std::cout << " -> MarketplaceSecurityManager OK! (publisher verify; clean/malware/system scan; approve/reject)" << std::endl;
    std::cout << " -> MarketplaceAnalytics OK! (downloads accumulate; revenue; 3 reviews; avg rating 4.5)" << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 193: MARKETPLACE PLATFORM PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;
    return 0;
}
