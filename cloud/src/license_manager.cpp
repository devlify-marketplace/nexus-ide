#include "nexus/cloud/license_manager.hpp"

namespace nexus::cloud {

LicenseManager& LicenseManager::instance() {
    static LicenseManager inst;
    return inst;
}

License LicenseManager::activateLicense(const std::string& key,
                                          LicenseActivation method) {
    License lic;
    lic.licenseKey = key;
    lic.activation = method;

    // Determine edition from key prefix convention
    if (key.starts_with("ENT-")) {
        lic.edition = LicenseEdition::ENTERPRISE;
    } else if (key.starts_with("PRO-")) {
        lic.edition = LicenseEdition::PROFESSIONAL;
    } else {
        lic.edition = LicenseEdition::COMMUNITY;
    }

    lic.valid = !key.empty();
    lic.gracePeriodDaysRemaining = 0;
    return lic;
}

bool LicenseManager::validateLicense(const License& license) {
    return license.valid && !license.licenseKey.empty();
}

License LicenseManager::communityLicense() {
    License lic;
    lic.edition     = LicenseEdition::COMMUNITY;
    lic.activation  = LicenseActivation::OFFLINE;
    lic.licenseKey  = "COMMUNITY-FREE";
    lic.valid       = true;
    return lic;
}

} // namespace nexus::cloud
