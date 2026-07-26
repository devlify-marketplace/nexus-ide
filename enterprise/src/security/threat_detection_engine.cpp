#include "nexus/enterprise/security/threat_detection_engine.hpp"
#include <algorithm>

namespace nexus::enterprise::security {

ThreatDetectionEngine& ThreatDetectionEngine::instance() {
    static ThreatDetectionEngine inst;
    return inst;
}

ThreatEvent ThreatDetectionEngine::detectThreat(
    ThreatCategory category,
    ThreatSeverity severity,
    const std::string& actorId,
    const std::string& targetResource,
    const std::string& orgId,
    const std::string& description,
    const std::string& ipAddress) {

    ThreatEvent ev;
    ev.threatId       = "thr-" + std::to_string(_events.size() + 1);
    ev.category       = category;
    ev.severity       = severity;
    ev.actorId        = actorId;
    ev.targetResource = targetResource;
    ev.orgId          = orgId;
    ev.description    = description;
    ev.ipAddress      = ipAddress;
    ev.resolved       = false;
    ev.detectedAt     = std::chrono::system_clock::now();
    _events.push_back(ev);
    return _events.back();
}

bool ThreatDetectionEngine::resolveThreat(const std::string& threatId) {
    for (auto& ev : _events) {
        if (ev.threatId == threatId) { ev.resolved = true; return true; }
    }
    return false;
}

std::vector<ThreatEvent> ThreatDetectionEngine::threatsForOrg(
    const std::string& orgId) const {
    std::vector<ThreatEvent> result;
    for (const auto& ev : _events) {
        if (ev.orgId == orgId) result.push_back(ev);
    }
    return result;
}

std::vector<ThreatEvent> ThreatDetectionEngine::unresolvedThreats(
    const std::string& orgId) const {
    std::vector<ThreatEvent> result;
    for (const auto& ev : _events) {
        if (ev.orgId == orgId && !ev.resolved) result.push_back(ev);
    }
    return result;
}

ThreatSummary ThreatDetectionEngine::generateSummary(
    const std::string& orgId) const {
    ThreatSummary s;
    s.orgId = orgId;

    for (const auto& ev : _events) {
        if (ev.orgId != orgId) continue;
        s.totalThreats++;
        if (ev.severity == ThreatSeverity::critical) s.criticalThreats++;
        if (ev.severity == ThreatSeverity::high)     s.highThreats++;
        if (ev.resolved)                             s.resolvedThreats++;
    }

    // Risk score: weighted by severity distribution
    s.riskScore = s.totalThreats == 0 ? 0.0 :
        std::min(1.0,
            (static_cast<double>(s.criticalThreats) * 0.5 +
             static_cast<double>(s.highThreats)     * 0.3) /
            std::max(1.0, static_cast<double>(s.totalThreats)));

    return s;
}

void ThreatDetectionEngine::clearAll() { _events.clear(); }

} // namespace nexus::enterprise::security
