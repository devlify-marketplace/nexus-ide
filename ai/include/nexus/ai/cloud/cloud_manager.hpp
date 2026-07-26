#ifndef NEXUS_CLOUD_MANAGER_HPP
#define NEXUS_CLOUD_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

enum class PrivacyPolicy {
    NEVER_UPLOAD_CODE,
    SELECTED_FILES_ONLY,
    ASK_EVERY_TIME,
    OPT_IN
};

struct CloudProviderStatus {
    std::string providerId;
    bool isConnected{false};
    double latencyMs{0.0};
    std::string healthStatus; // "healthy", "degraded", "offline"
};

class CloudManager {
public:
    static CloudManager& instance();

    bool initializeCloudPlatform(PrivacyPolicy policy = PrivacyPolicy::NEVER_UPLOAD_CODE);
    std::vector<CloudProviderStatus> getProviderHealth();
    bool setPrivacyPolicy(PrivacyPolicy policy);

private:
    CloudManager() = default;
    PrivacyPolicy m_policy{PrivacyPolicy::NEVER_UPLOAD_CODE};
};

} // namespace nexus::ai

#endif // NEXUS_CLOUD_MANAGER_HPP
