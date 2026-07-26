#ifndef NEXUS_GITOPS_MANAGER_HPP
#define NEXUS_GITOPS_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::devops {

enum class GitOpsEnvironment { development, testing, staging, production };
enum class DriftStatus        { clean, drifted, reconciling, unknown };

struct GitOpsApplication {
    std::string appId;
    std::string name;
    std::string orgId;
    std::string repoUrl;
    std::string targetBranch;       // e.g. "main"
    std::string manifestPath;       // path to Kubernetes manifests
    GitOpsEnvironment environment;
    DriftStatus driftStatus{DriftStatus::unknown};
    bool autoSync{true};
    unsigned int syncRevision{0};
};

struct EnvironmentPromotion {
    std::string promotionId;
    std::string appId;
    GitOpsEnvironment fromEnv;
    GitOpsEnvironment toEnv;
    std::string promotedBy;
    bool succeeded{false};
};

class GitOpsManager {
public:
    static GitOpsManager& instance();

    GitOpsApplication registerApp(const std::string& name,
                                   const std::string& orgId,
                                   const std::string& repoUrl,
                                   const std::string& branch,
                                   const std::string& manifestPath,
                                   GitOpsEnvironment env);

    bool syncApp(const std::string& appId);
    bool detectDrift(const std::string& appId);
    bool reconcile(const std::string& appId);

    EnvironmentPromotion promoteEnvironment(const std::string& appId,
                                             GitOpsEnvironment from,
                                             GitOpsEnvironment to,
                                             const std::string& promotedBy);

    GitOpsApplication* findApp(const std::string& appId);
    const std::vector<GitOpsApplication>& allApps() const;

private:
    GitOpsManager() = default;
    std::vector<GitOpsApplication>  _apps;
    std::vector<EnvironmentPromotion> _promotions;
};

} // namespace nexus::enterprise::devops

#endif // NEXUS_GITOPS_MANAGER_HPP
