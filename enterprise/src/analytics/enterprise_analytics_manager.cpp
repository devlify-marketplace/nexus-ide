#include "nexus/enterprise/analytics/enterprise_analytics_manager.hpp"

namespace nexus::enterprise::analytics {

EnterpriseAnalyticsManager& EnterpriseAnalyticsManager::instance() {
    static EnterpriseAnalyticsManager inst;
    return inst;
}

EngineeringMetrics EnterpriseAnalyticsManager::recordEngineeringMetrics(
    const std::string& orgId,
    double buildSuccessRate, double deploySuccessRate,
    double leadTimeDays, double mttrHours,
    int activeDevelopers, int totalBuilds, int totalDeployments) {

    EngineeringMetrics m;
    m.orgId                = orgId;
    m.buildSuccessRatePct  = buildSuccessRate;
    m.deploySuccessRatePct = deploySuccessRate;
    m.leadTimeDays         = leadTimeDays;
    m.mttrHours            = mttrHours;
    m.activeDevelopers     = activeDevelopers;
    m.totalBuilds          = totalBuilds;
    m.totalDeployments     = totalDeployments;
    _engMetrics[orgId]     = m;
    return m;
}

AIGovernanceMetrics EnterpriseAnalyticsManager::recordAIMetrics(
    const std::string& orgId,
    long long requests, long long tokens,
    double usdCost,
    int sensitiveApproved, int sensitiveDenied,
    double policyCompliancePct) {

    AIGovernanceMetrics m;
    m.orgId                        = orgId;
    m.totalAiRequests              = requests;
    m.totalTokensConsumed          = tokens;
    m.inferenceUsdCost             = usdCost;
    m.sensitiveOperationsApproved  = sensitiveApproved;
    m.sensitiveOperationsDenied    = sensitiveDenied;
    m.policyCompliancePct          = policyCompliancePct;
    _aiMetrics[orgId]              = m;
    return m;
}

bool EnterpriseAnalyticsManager::trackModelUsage(
    const std::string& orgId,
    const std::string& modelName,
    long long tokens) {
    auto it = _aiMetrics.find(orgId);
    if (it == _aiMetrics.end()) return false;
    it->second.usageByModel[modelName] += tokens;
    return true;
}

WorkspaceActivityRecord EnterpriseAnalyticsManager::recordWorkspaceActivity(
    const std::string& workspaceId, const std::string& orgId,
    int activeUsers, int commits, int builds,
    int deployments, long long aiRequests) {

    WorkspaceActivityRecord rec;
    rec.workspaceId       = workspaceId;
    rec.orgId             = orgId;
    rec.activeUsersToday  = activeUsers;
    rec.commitsToday      = commits;
    rec.buildsTriggedToday = builds;
    rec.deploymentsToday  = deployments;
    rec.aiRequestsToday   = aiRequests;
    _activity.push_back(rec);
    return rec;
}

const EngineeringMetrics* EnterpriseAnalyticsManager::latestEngMetrics(
    const std::string& orgId) const {
    auto it = _engMetrics.find(orgId);
    return it != _engMetrics.end() ? &it->second : nullptr;
}

const AIGovernanceMetrics* EnterpriseAnalyticsManager::latestAIMetrics(
    const std::string& orgId) const {
    auto it = _aiMetrics.find(orgId);
    return it != _aiMetrics.end() ? &it->second : nullptr;
}

const std::vector<WorkspaceActivityRecord>&
EnterpriseAnalyticsManager::allActivity() const {
    return _activity;
}

} // namespace nexus::enterprise::analytics
