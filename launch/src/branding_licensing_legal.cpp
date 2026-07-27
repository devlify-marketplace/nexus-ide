#include "nexus/launch/branding_licensing_legal.hpp"
#include <algorithm>

namespace nexus::launch {

// ── BrandingManager ───────────────────────────────────────────────────────────

BrandingManager& BrandingManager::instance() {
    static BrandingManager inst;
    return inst;
}

BrandAsset BrandingManager::registerAsset(
    AssetType type,
    const std::string& name,
    const std::string& resolution,
    const std::string& path) {

    BrandAsset a{type, name, resolution, path, true};
    _assets.push_back(a);
    return a;
}

size_t BrandingManager::validatedCount() const {
    return static_cast<size_t>(std::count_if(
        _assets.begin(), _assets.end(),
        [](const BrandAsset& a) { return a.validated; }));
}

const std::vector<BrandAsset>& BrandingManager::allAssets() const {
    return _assets;
}

// ── LicensingManager ──────────────────────────────────────────────────────────

LicensingManager& LicensingManager::instance() {
    static LicensingManager inst;
    return inst;
}

LicenseAgreement LicensingManager::registerLicense(
    LicenseTier tier,
    const std::string& name,
    const std::string& version,
    const std::string& content) {

    LicenseAgreement l{tier, name, version, content, true};
    _licenses.push_back(l);
    return l;
}

ThirdPartyAttribution LicensingManager::addAttribution(
    const std::string& libName,
    const std::string& licType,
    const std::string& copyright) {

    ThirdPartyAttribution t{libName, licType, copyright};
    _attributions.push_back(t);
    return t;
}

size_t LicensingManager::licenseCount() const {
    return _licenses.size();
}

size_t LicensingManager::attributionCount() const {
    return _attributions.size();
}

const std::vector<LicenseAgreement>& LicensingManager::allLicenses() const {
    return _licenses;
}

const std::vector<ThirdPartyAttribution>& LicensingManager::allAttributions() const {
    return _attributions;
}

// ── LegalValidationManager ───────────────────────────────────────────────────

LegalValidationManager& LegalValidationManager::instance() {
    static LegalValidationManager inst;
    return inst;
}

LegalNotice LegalValidationManager::registerNotice(
    const std::string& title,
    const std::string& category,
    bool validated,
    const std::string& notes) {

    LegalNotice n{title, category, validated, notes};
    _notices.push_back(n);
    return n;
}

size_t LegalValidationManager::validatedCount() const {
    return static_cast<size_t>(std::count_if(
        _notices.begin(), _notices.end(),
        [](const LegalNotice& n) { return n.validated; }));
}

bool LegalValidationManager::fullyValidated() const {
    return !_notices.empty() && validatedCount() == _notices.size();
}

const std::vector<LegalNotice>& LegalValidationManager::allNotices() const {
    return _notices;
}

} // namespace nexus::launch
