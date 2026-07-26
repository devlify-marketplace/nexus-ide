#ifndef NEXUS_THREAT_DETECTION_ENGINE_HPP
#define NEXUS_THREAT_DETECTION_ENGINE_HPP

#include <string>
#include <vector>
#include <chrono>

namespace nexus::enterprise::security {

enum class ThreatCategory {
    unauthorizedAccess,
    credentialAbuse,
    privilegeEscalation,
    suspiciousLogin,
    bruteForce,
    apiAbuse,
    policyViolation,
    maliciousAutomation,
};

enum class ThreatSeverity { info, low, medium, high, critical };

struct ThreatEvent {
    std::string threatId;
    ThreatCategory category;
    ThreatSeverity severity;
    std::string actorId;
    std::string targetResource;
    std::string orgId;
    std::string description;
    std::string ipAddress;
    bool resolved{false};
    std::chrono::system_clock::time_point detectedAt;
};

struct ThreatSummary {
    std::string orgId;
    size_t totalThreats{0};
    size_t criticalThreats{0};
    size_t highThreats{0};
    size_t resolvedThreats{0};
    double riskScore{0.0};  // 0.0–1.0
};

class ThreatDetectionEngine {
public:
    static ThreatDetectionEngine& instance();

    ThreatEvent detectThreat(ThreatCategory category,
                              ThreatSeverity severity,
                              const std::string& actorId,
                              const std::string& targetResource,
                              const std::string& orgId,
                              const std::string& description,
                              const std::string& ipAddress = "");

    bool resolveThreat(const std::string& threatId);

    std::vector<ThreatEvent> threatsForOrg(const std::string& orgId) const;
    std::vector<ThreatEvent> unresolvedThreats(const std::string& orgId) const;
    ThreatSummary generateSummary(const std::string& orgId) const;

    void clearAll();

private:
    ThreatDetectionEngine() = default;
    std::vector<ThreatEvent> _events;
};

} // namespace nexus::enterprise::security

#endif // NEXUS_THREAT_DETECTION_ENGINE_HPP
