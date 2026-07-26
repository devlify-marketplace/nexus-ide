#ifndef NEXUS_LICENSE_MANAGER_HPP
#define NEXUS_LICENSE_MANAGER_HPP

#include <string>

namespace nexus::cloud {

enum class LicenseEdition {
    COMMUNITY,
    PROFESSIONAL,
    ENTERPRISE
};

enum class LicenseActivation {
    OFFLINE,
    ONLINE
};

struct License {
    LicenseEdition edition{LicenseEdition::COMMUNITY};
    LicenseActivation activation{LicenseActivation::OFFLINE};
    std::string licenseKey;
    bool valid{false};
    int gracePeriodDaysRemaining{0};
};

class LicenseManager {
public:
    static LicenseManager& instance();

    License activateLicense(const std::string& key,
                              LicenseActivation method = LicenseActivation::OFFLINE);
    bool validateLicense(const License& license);
    License communityLicense(); // always available, no key needed

private:
    LicenseManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_LICENSE_MANAGER_HPP
