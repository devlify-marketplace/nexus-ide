#include "nexus/enterprise/devops/gitops_manager.hpp"
#include <algorithm>

namespace nexus::enterprise::devops {

GitOpsManager& GitOpsManager::instance() {
    static GitOpsManager inst;
    return inst;
}

GitOpsApplication GitOpsManager::registerApp(
    const std::string& name, const std::string& orgId,
    const std::string& repoUrl, const std::string& branch,
    const std::string& manifestPath, GitOpsEnvironment env) {

    GitOpsApplication app;
    app.appId         = "gitops-" + std::to_string(
        std::hash<std::string>{}(orgId + name) & 0xFFFFFF);
    app.name          = name;
    app.orgId         = orgId;
    app.repoUrl       = repoUrl;
    app.targetBranch  = branch;
    app.manifestPath  = manifestPath;
    app.environment   = env;
    app.driftStatus   = DriftStatus::unknown;
    app.autoSync      = true;
    app.syncRevision  = 0;
    _apps.push_back(app);
    return _apps.back();
}

bool GitOpsManager::syncApp(const std::string& appId) {
    auto* app = findApp(appId);
    if (!app) return false;
    app->syncRevision++;
    app->driftStatus = DriftStatus::clean;
    return true;
}

bool GitOpsManager::detectDrift(const std::string& appId) {
    auto* app = findApp(appId);
    if (!app) return false;
    // Simulate drift detected
    app->driftStatus = DriftStatus::drifted;
    return true;
}

bool GitOpsManager::reconcile(const std::string& appId) {
    auto* app = findApp(appId);
    if (!app || app->driftStatus != DriftStatus::drifted) return false;
    app->driftStatus = DriftStatus::reconciling;
    app->syncRevision++;
    app->driftStatus = DriftStatus::clean;
    return true;
}

EnvironmentPromotion GitOpsManager::promoteEnvironment(
    const std::string& appId,
    GitOpsEnvironment from,
    GitOpsEnvironment to,
    const std::string& promotedBy) {

    EnvironmentPromotion promo;
    promo.promotionId = "promo-" + std::to_string(_promotions.size() + 1);
    promo.appId       = appId;
    promo.fromEnv     = from;
    promo.toEnv       = to;
    promo.promotedBy  = promotedBy;
    promo.succeeded   = true;

    // Update application environment
    if (auto* app = findApp(appId)) app->environment = to;
    _promotions.push_back(promo);
    return _promotions.back();
}

GitOpsApplication* GitOpsManager::findApp(const std::string& appId) {
    for (auto& a : _apps) if (a.appId == appId) return &a;
    return nullptr;
}

const std::vector<GitOpsApplication>& GitOpsManager::allApps() const {
    return _apps;
}

} // namespace nexus::enterprise::devops
