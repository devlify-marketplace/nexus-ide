#ifndef NEXUS_ENTERPRISE_ANALYTICS_MANAGER_HPP
#define NEXUS_ENTERPRISE_ANALYTICS_MANAGER_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::enterprise::analytics {

struct EngineeringMetrics {
    std::string orgId;
    double buildSuccessRatePct{0.0};
    double deploySuccessRatePct{0.0};
    double leadTimeDays{0.0};     // commit → production
    double cycleTimeDays{0.0};    // code start → deploy
    double mttrHours{0.0};        // Mean Time To Recovery
    double testCoveragePct{0.0};
    int    activeDevelopers{0};
    int    totalBuilds{0};
    int    totalDeployments{0};
    int    openBugs{0};
    double technicalDebtHours{0.0};
};

struct AIGovernanceMetrics {
    std::string orgId;
    long long   totalAiRequests{0};
    long long   totalTokensConsumed{0};
    double      inferenceUsdCost{0.0};
    int         sensitiveOperationsApproved{0};
    int         sensitiveOperationsDenied{0};
    double      policyCompliancePct{0.0};
    std::unordered_map<std::string, long long> usageByModel;  // model→token count
};

struct WorkspaceActivityRecord {
    std::string workspaceId;
    std::string orgId;
    int         activeUsersToday{0};
    int         commitsToday{0};
    int         buildsTriggedToday{0};
    int         deploymentsToday{0};
    long long   aiRequestsToday{0};
};

class EnterpriseAnalyticsManager {
public:
    static EnterpriseAnalyticsManager& instance();

    EngineeringMetrics recordEngineeringMetrics(const std::string& orgId,
                                                 double buildSuccessRate,
                                                 double deploySuccessRate,
                                                 double leadTimeDays,
                                                 double mttrHours,
                                                 int activeDevelopers,
                                                 int totalBuilds,
                                                 int totalDeployments);

    AIGovernanceMetrics recordAIMetrics(const std::string& orgId,
                                         long long requests,
                                         long long tokens,
                                         double usdCost,
                                         int sensitiveApproved,
                                         int sensitiveDenied,
                                         double policyCompliancePct);

    bool trackModelUsage(const std::string& orgId,
                          const std::string& modelName,
                          long long tokens);

    WorkspaceActivityRecord recordWorkspaceActivity(
        const std::string& workspaceId,
        const std::string& orgId,
        int activeUsers, int commits,
        int builds, int deployments,
        long long aiRequests);

    const EngineeringMetrics* latestEngMetrics(const std::string& orgId) const;
    const AIGovernanceMetrics* latestAIMetrics(const std::string& orgId) const;
    const std::vector<WorkspaceActivityRecord>& allActivity() const;

private:
    EnterpriseAnalyticsManager() = default;
    std::unordered_map<std::string, EngineeringMetrics> _engMetrics;
    std::unordered_map<std::string, AIGovernanceMetrics> _aiMetrics;
    std::vector<WorkspaceActivityRecord> _activity;
};

} // namespace nexus::enterprise::analytics

#endif // NEXUS_ENTERPRISE_ANALYTICS_MANAGER_HPP
