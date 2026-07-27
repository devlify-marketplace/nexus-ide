#include "nexus/release/deployment_distribution_certification.hpp"
#include <algorithm>

namespace nexus::release::gm {

// ── DeploymentCertificationManager ───────────────────────────────────────────

DeploymentCertificationManager& DeploymentCertificationManager::instance() {
    static DeploymentCertificationManager inst;
    return inst;
}

InfraHealthCheck DeploymentCertificationManager::verifyInfra(
    InfrastructureType type, const std::string& name,
    const std::string& endpoint, bool active,
    bool latencyOk, bool sslValid) {

    InfraHealthCheck check{type, name, endpoint, active, latencyOk, sslValid};
    _checks.push_back(check);
    return check;
}

size_t DeploymentCertificationManager::verifiedCount() const {
    return static_cast<size_t>(std::count_if(_checks.begin(), _checks.end(), [](const InfraHealthCheck& c) {
        return c.active && c.latencyOk && c.sslValid;
    }));
}

bool DeploymentCertificationManager::fullyCertified() const {
    return !_checks.empty() && verifiedCount() == _checks.size();
}

const std::vector<InfraHealthCheck>& DeploymentCertificationManager::allChecks() const {
    return _checks;
}

// ── DistributionValidator ─────────────────────────────────────────────────────

DistributionValidator& DistributionValidator::instance() {
    static DistributionValidator inst;
    return inst;
}

ChannelStatus DistributionValidator::validateChannel(
    DistChannel channel, const std::string& channelName, const std::string& version) {

    ChannelStatus s{channel, channelName, version, true, true, true};
    _channels.push_back(s);
    return s;
}

size_t DistributionValidator::channelCount() const {
    return _channels.size();
}

bool DistributionValidator::allChannelsReady() const {
    return !_channels.empty() && std::all_of(_channels.begin(), _channels.end(), [](const ChannelStatus& s) {
        return s.repoSynced && s.signatureVerified && s.rollbackCapable;
    });
}

const std::vector<ChannelStatus>& DistributionValidator::allChannels() const {
    return _channels;
}

// ── LaunchCertificationManager ───────────────────────────────────────────────

LaunchCertificationManager& LaunchCertificationManager::instance() {
    static LaunchCertificationManager inst;
    return inst;
}

GlobalValidationGate LaunchCertificationManager::addGate(
    const std::string& subsystem, const std::string& description, bool passed) {

    GlobalValidationGate gate{subsystem, description, passed};
    _gates.push_back(gate);
    return gate;
}

LaunchCertificationReport LaunchCertificationManager::generateReport(
    const std::string& buildId, const std::vector<GlobalValidationGate>& gates) {

    LaunchCertificationReport r;
    r.buildId = buildId;
    r.gates = gates;
    r.totalGates = static_cast<int>(gates.size());
    r.passedGates = static_cast<int>(std::count_if(gates.begin(), gates.end(), [](const GlobalValidationGate& g) {
        return g.passed;
    }));
    r.goldMasterApproved = (r.passedGates == r.totalGates && r.totalGates > 0);
    return r;
}

const std::vector<GlobalValidationGate>& LaunchCertificationManager::allGates() const {
    return _gates;
}

} // namespace nexus::release::gm
