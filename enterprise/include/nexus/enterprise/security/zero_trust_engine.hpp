#ifndef NEXUS_ZERO_TRUST_ENGINE_HPP
#define NEXUS_ZERO_TRUST_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::security {

enum class TrustLevel { untrusted, low, medium, high, verified };
enum class AuthFactor  { password, totp, hardwareKey, biometric, pushNotification };

struct DeviceTrustProfile {
    std::string deviceId;
    std::string userId;
    std::string platform;       // "windows", "macos", "linux", "ios", "android"
    bool encryptionEnabled{false};
    bool firewallEnabled{false};
    bool patchedRecently{false};
    TrustLevel trustLevel{TrustLevel::untrusted};
};

struct AuthContext {
    std::string sessionId;
    std::string userId;
    std::string deviceId;
    std::string ipAddress;
    std::string location;       // ISO country code
    std::vector<AuthFactor> completedFactors;
    double riskScore{0.0};      // 0.0 (clean) – 1.0 (critical)
    TrustLevel trustLevel{TrustLevel::untrusted};
};

struct AccessDecision {
    std::string requestId;
    bool allowed{false};
    TrustLevel grantedTrust{TrustLevel::untrusted};
    std::string reason;
};

class ZeroTrustEngine {
public:
    static ZeroTrustEngine& instance();

    /// Evaluate continuous-auth context and compute trust level + decision.
    AccessDecision evaluate(const AuthContext& ctx) const;

    /// Register/update device trust profile.
    DeviceTrustProfile registerDevice(const std::string& deviceId,
                                       const std::string& userId,
                                       const std::string& platform,
                                       bool encrypted,
                                       bool firewall,
                                       bool patched);

    const DeviceTrustProfile* findDevice(const std::string& deviceId) const;

    double computeRiskScore(const AuthContext& ctx) const;

    const std::vector<DeviceTrustProfile>& allDevices() const;

private:
    ZeroTrustEngine() = default;
    std::vector<DeviceTrustProfile> _devices;
};

} // namespace nexus::enterprise::security

#endif // NEXUS_ZERO_TRUST_ENGINE_HPP
