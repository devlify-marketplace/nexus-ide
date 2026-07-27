#ifndef NEXUS_EXECUTIVE_DASHBOARD_HPP
#define NEXUS_EXECUTIVE_DASHBOARD_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::analytics {

struct BusinessKPI {
    std::string name;
    double      value{0.0};
    std::string unit;          // "%" | "count" | "USD" | "hours"
    double      targetValue{0.0};
    bool        onTrack{false};
};

struct InfrastructureHealthSummary {
    int    totalClusters{0};
    int    healthyClusters{0};
    int    degradedClusters{0};
    int    totalServices{0};
    double uptimePct{0.0};
};

struct ExecutiveSummary {
    std::string orgId;
    std::string snapshotDate;
    int         totalDevelopers{0};
    int         activeWorkspaces{0};
    int         repositoriesManaged{0};
    int         deploymentsThisMonth{0};
    double      deploySuccessRatePct{0.0};
    long long   aiRequestsThisMonth{0};
    double      aiCostUsdThisMonth{0.0};
    std::string securityPosture;     // "green" | "yellow" | "red"
    std::string complianceStatus;    // "compliant" | "partial" | "non-compliant"
    std::vector<BusinessKPI> kpis;
    InfrastructureHealthSummary infraHealth;
};

class ExecutiveDashboard {
public:
    static ExecutiveDashboard& instance();

    ExecutiveSummary generateSummary(
        const std::string& orgId,
        const std::string& snapshotDate,
        int totalDevelopers,
        int activeWorkspaces,
        int deployments,
        double deploySuccessRate,
        long long aiRequests,
        double aiCostUsd,
        const std::string& securityPosture,
        const std::string& complianceStatus,
        const InfrastructureHealthSummary& infraHealth);

    BusinessKPI addKPI(ExecutiveSummary& summary,
                        const std::string& name,
                        double value,
                        const std::string& unit,
                        double target);

    const std::vector<ExecutiveSummary>& allSummaries() const;

private:
    ExecutiveDashboard() = default;
    std::vector<ExecutiveSummary> _summaries;
};

} // namespace nexus::enterprise::analytics

#endif // NEXUS_EXECUTIVE_DASHBOARD_HPP
