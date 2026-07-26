#ifndef NEXUS_KUBERNETES_MANAGER_HPP
#define NEXUS_KUBERNETES_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::devops {

enum class DeploymentStrategy { rollingUpdate, canary, blueGreen };
enum class ClusterHealth      { healthy, degraded, unreachable };

struct K8sNamespace {
    std::string namespaceId;
    std::string name;
    std::string clusterId;
    size_t podCount{0};
};

struct K8sCluster {
    std::string clusterId;
    std::string name;
    std::string region;
    std::string provider;           // "aws", "gcp", "azure", "on-prem"
    ClusterHealth health{ClusterHealth::healthy};
    size_t nodeCount{0};
    std::vector<K8sNamespace> namespaces;
};

struct K8sDeployment {
    std::string deploymentId;
    std::string appName;
    std::string clusterId;
    std::string namespaceName;
    std::string imageTag;
    DeploymentStrategy strategy;
    unsigned int replicaTarget{1};
    unsigned int replicaReady{0};
    bool succeeded{false};
};

class KubernetesManager {
public:
    static KubernetesManager& instance();

    K8sCluster registerCluster(const std::string& name,
                                const std::string& region,
                                const std::string& provider,
                                size_t nodeCount);

    K8sNamespace createNamespace(const std::string& clusterId,
                                  const std::string& name);

    K8sDeployment deployApp(const std::string& appName,
                             const std::string& clusterId,
                             const std::string& ns,
                             const std::string& imageTag,
                             DeploymentStrategy strategy,
                             unsigned int replicas);

    bool scaleDeployment(const std::string& deploymentId,
                          unsigned int newReplicas);

    bool rollbackDeployment(const std::string& deploymentId);

    K8sCluster* findCluster(const std::string& clusterId);
    const std::vector<K8sCluster>&    allClusters()    const;
    const std::vector<K8sDeployment>& allDeployments() const;

private:
    KubernetesManager() = default;
    std::vector<K8sCluster>    _clusters;
    std::vector<K8sDeployment> _deployments;
};

} // namespace nexus::enterprise::devops

#endif // NEXUS_KUBERNETES_MANAGER_HPP
