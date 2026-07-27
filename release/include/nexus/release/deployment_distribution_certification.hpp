#ifndef NEXUS_DEPLOYMENT_DISTRIBUTION_CERTIFICATION_HPP
#define NEXUS_DEPLOYMENT_DISTRIBUTION_CERTIFICATION_HPP

#include <string>
#include <vector>

namespace nexus::release::gm {

// ── DeploymentCertificationManager ───────────────────────────────────────────

enum class InfrastructureType {
    downloadServer, updateServer, marketplaceServer, cloudBackend,
    authService, licensingService, mirrorServer, cdnEdge,
};

struct InfraHealthCheck {
    InfrastructureType type;
    std::string        name;
    std::string        endpointUrl;
    bool               active{true};
    bool               latencyOk{true};
    bool               sslValid{true};
};

class DeploymentCertificationManager {
public:
    static DeploymentCertificationManager& instance();

    InfraHealthCheck verifyInfra(InfrastructureType type,
                                 const std::string& name,
                                 const std::string& endpoint,
                                 bool active = true,
                                 bool latencyOk = true,
                                 bool sslValid = true);

    size_t verifiedCount() const;
    bool   fullyCertified() const;
    const std::vector<InfraHealthCheck>& allChecks() const;

private:
    DeploymentCertificationManager() = default;
    std::vector<InfraHealthCheck> _checks;
};

// ── DistributionValidator ─────────────────────────────────────────────────────

enum class DistChannel { stable, beta, nightly, enterpriseLts };

struct ChannelStatus {
    DistChannel channel;
    std::string channelName;
    std::string currentVersion;
    bool        repoSynced{true};
    bool        signatureVerified{true};
    bool        rollbackCapable{true};
};

class DistributionValidator {
public:
    static DistributionValidator& instance();

    ChannelStatus validateChannel(DistChannel channel,
                                   const std::string& channelName,
                                   const std::string& version);

    size_t channelCount() const;
    bool   allChannelsReady() const;
    const std::vector<ChannelStatus>& allChannels() const;

private:
    DistributionValidator() = default;
    std::vector<ChannelStatus> _channels;
};

// ── ReleaseValidationManager & LaunchCertificationManager ────────────────────

struct GlobalValidationGate {
    std::string subsystem;  // "Desktop IDE", "AI Platform", "Cloud Platform", …
    std::string description;
    bool        passed{true};
};

struct LaunchCertificationReport {
    std::string buildId;
    std::vector<GlobalValidationGate> gates;
    int  totalGates{0};
    int  passedGates{0};
    bool goldMasterApproved{false};
};

class LaunchCertificationManager {
public:
    static LaunchCertificationManager& instance();

    GlobalValidationGate addGate(const std::string& subsystem,
                                  const std::string& description,
                                  bool passed);

    LaunchCertificationReport generateReport(const std::string& buildId,
                                              const std::vector<GlobalValidationGate>& gates);

    const std::vector<GlobalValidationGate>& allGates() const;

private:
    LaunchCertificationManager() = default;
    std::vector<GlobalValidationGate> _gates;
};

} // namespace nexus::release::gm
#endif // NEXUS_DEPLOYMENT_DISTRIBUTION_CERTIFICATION_HPP
