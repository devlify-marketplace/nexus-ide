#include "nexus/enterprise/security/zero_trust_engine.hpp"
#include <algorithm>
#include <numeric>

namespace nexus::enterprise::security {

ZeroTrustEngine& ZeroTrustEngine::instance() {
    static ZeroTrustEngine inst;
    return inst;
}

DeviceTrustProfile ZeroTrustEngine::registerDevice(
    const std::string& deviceId, const std::string& userId,
    const std::string& platform, bool encrypted, bool firewall, bool patched) {

    DeviceTrustProfile p;
    p.deviceId           = deviceId;
    p.userId             = userId;
    p.platform           = platform;
    p.encryptionEnabled  = encrypted;
    p.firewallEnabled    = firewall;
    p.patchedRecently    = patched;

    const int score = (encrypted ? 1 : 0) + (firewall ? 1 : 0) + (patched ? 1 : 0);
    if      (score == 3) p.trustLevel = TrustLevel::verified;
    else if (score == 2) p.trustLevel = TrustLevel::high;
    else if (score == 1) p.trustLevel = TrustLevel::medium;
    else                  p.trustLevel = TrustLevel::low;

    // Update existing or insert new
    for (auto& d : _devices) {
        if (d.deviceId == deviceId) { d = p; return p; }
    }
    _devices.push_back(p);
    return p;
}

double ZeroTrustEngine::computeRiskScore(const AuthContext& ctx) const {
    double risk = 0.0;

    // Penalise weak device trust
    if (ctx.trustLevel == TrustLevel::untrusted) risk += 0.4;
    else if (ctx.trustLevel == TrustLevel::low)  risk += 0.2;

    // Penalise missing MFA factors
    if (ctx.completedFactors.empty())             risk += 0.3;
    else if (ctx.completedFactors.size() == 1)    risk += 0.1;

    // Unusual location heuristic (non-trusted subnet prefix)
    if (!ctx.ipAddress.empty() && ctx.ipAddress.substr(0, 3) != "10.") risk += 0.1;

    return std::min(risk, 1.0);
}

AccessDecision ZeroTrustEngine::evaluate(const AuthContext& ctx) const {
    AccessDecision decision;
    decision.requestId    = "zt-" + ctx.sessionId;
    decision.grantedTrust = ctx.trustLevel;

    const double risk = computeRiskScore(ctx);

    if (risk >= 0.7) {
        decision.allowed = false;
        decision.reason  = "Risk score too high (" + std::to_string(risk) + ")";
    } else if (ctx.trustLevel == TrustLevel::untrusted) {
        decision.allowed = false;
        decision.reason  = "Untrusted device — registration required";
    } else if (ctx.completedFactors.empty()) {
        decision.allowed = false;
        decision.reason  = "No authentication factors completed";
    } else {
        decision.allowed = true;
        decision.reason  = "Zero Trust evaluation passed";
    }
    return decision;
}

const DeviceTrustProfile* ZeroTrustEngine::findDevice(
    const std::string& deviceId) const {
    for (const auto& d : _devices) {
        if (d.deviceId == deviceId) return &d;
    }
    return nullptr;
}

const std::vector<DeviceTrustProfile>& ZeroTrustEngine::allDevices() const {
    return _devices;
}

} // namespace nexus::enterprise::security
