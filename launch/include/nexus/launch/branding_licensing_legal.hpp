#ifndef NEXUS_BRANDING_LICENSING_LEGAL_HPP
#define NEXUS_BRANDING_LICENSING_LEGAL_HPP

#include <string>
#include <vector>

namespace nexus::launch {

// ── BrandingManager ───────────────────────────────────────────────────────────

enum class AssetType { logo, splash, installerArt, icon, metadata, aboutDialog, banner };

struct BrandAsset {
    AssetType   type;
    std::string name;
    std::string resolution; // e.g. "1024x1024", "SVG", "PNG"
    std::string path;
    bool        validated{true};
};

class BrandingManager {
public:
    static BrandingManager& instance();

    BrandAsset registerAsset(AssetType type,
                              const std::string& name,
                              const std::string& resolution,
                              const std::string& path);

    size_t validatedCount() const;
    const std::vector<BrandAsset>& allAssets() const;

private:
    BrandingManager() = default;
    std::vector<BrandAsset> _assets;
};

// ── LicensingManager ──────────────────────────────────────────────────────────

enum class LicenseTier { community, professional, enterprise, openSource };

struct LicenseAgreement {
    LicenseTier tier;
    std::string name;
    std::string version;
    std::string content;
    bool        validated{true};
};

struct ThirdPartyAttribution {
    std::string libraryName;
    std::string licenseType; // e.g. "MIT", "Apache-2.0", "BSD-3-Clause"
    std::string copyright;
};

class LicensingManager {
public:
    static LicensingManager& instance();

    LicenseAgreement registerLicense(LicenseTier tier,
                                      const std::string& name,
                                      const std::string& version,
                                      const std::string& content);

    ThirdPartyAttribution addAttribution(const std::string& libName,
                                         const std::string& licType,
                                         const std::string& copyright);

    size_t licenseCount() const;
    size_t attributionCount() const;
    const std::vector<LicenseAgreement>& allLicenses() const;
    const std::vector<ThirdPartyAttribution>& allAttributions() const;

private:
    LicensingManager() = default;
    std::vector<LicenseAgreement> _licenses;
    std::vector<ThirdPartyAttribution> _attributions;
};

// ── LegalValidationManager ───────────────────────────────────────────────────

struct LegalNotice {
    std::string title;
    std::string category; // e.g. "Privacy Policy", "Terms of Service", "EULA", "Export Control"
    bool        validated{true};
    std::string complianceNotes;
};

class LegalValidationManager {
public:
    static LegalValidationManager& instance();

    LegalNotice registerNotice(const std::string& title,
                                const std::string& category,
                                bool validated,
                                const std::string& notes = "");

    size_t validatedCount() const;
    bool fullyValidated() const;
    const std::vector<LegalNotice>& allNotices() const;

private:
    LegalValidationManager() = default;
    std::vector<LegalNotice> _notices;
};

} // namespace nexus::launch
#endif // NEXUS_BRANDING_LICENSING_LEGAL_HPP
