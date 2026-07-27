#include "nexus/enterprise/analytics/executive_dashboard.hpp"

namespace nexus::enterprise::analytics {

ExecutiveDashboard& ExecutiveDashboard::instance() {
    static ExecutiveDashboard inst;
    return inst;
}

ExecutiveSummary ExecutiveDashboard::generateSummary(
    const std::string& orgId,
    const std::string& snapshotDate,
    int totalDevelopers, int activeWorkspaces,
    int deployments, double deploySuccessRate,
    long long aiRequests, double aiCostUsd,
    const std::string& securityPosture,
    const std::string& complianceStatus,
    const InfrastructureHealthSummary& infraHealth) {

    ExecutiveSummary s;
    s.orgId                   = orgId;
    s.snapshotDate            = snapshotDate;
    s.totalDevelopers         = totalDevelopers;
    s.activeWorkspaces        = activeWorkspaces;
    s.deploymentsThisMonth    = deployments;
    s.deploySuccessRatePct    = deploySuccessRate;
    s.aiRequestsThisMonth     = aiRequests;
    s.aiCostUsdThisMonth      = aiCostUsd;
    s.securityPosture         = securityPosture;
    s.complianceStatus        = complianceStatus;
    s.infraHealth             = infraHealth;
    _summaries.push_back(s);
    return _summaries.back();
}

BusinessKPI ExecutiveDashboard::addKPI(
    ExecutiveSummary& summary,
    const std::string& name,
    double value,
    const std::string& unit,
    double target) {

    BusinessKPI kpi;
    kpi.name        = name;
    kpi.value       = value;
    kpi.unit        = unit;
    kpi.targetValue = target;
    kpi.onTrack     = (value >= target);
    summary.kpis.push_back(kpi);
    return kpi;
}

const std::vector<ExecutiveSummary>& ExecutiveDashboard::allSummaries() const {
    return _summaries;
}

} // namespace nexus::enterprise::analytics
