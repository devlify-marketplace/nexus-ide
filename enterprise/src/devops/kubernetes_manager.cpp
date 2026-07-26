#include "nexus/enterprise/devops/kubernetes_manager.hpp"
#include <algorithm>

namespace nexus::enterprise::devops {

KubernetesManager& KubernetesManager::instance() {
    static KubernetesManager inst;
    return inst;
}

K8sCluster KubernetesManager::registerCluster(
    const std::string& name, const std::string& region,
    const std::string& provider, size_t nodeCount) {

    K8sCluster c;
    c.clusterId = "cluster-" + std::to_string(
        std::hash<std::string>{}(name + region) & 0xFFFFFF);
    c.name      = name;
    c.region    = region;
    c.provider  = provider;
    c.health    = ClusterHealth::healthy;
    c.nodeCount = nodeCount;
    _clusters.push_back(c);
    return _clusters.back();
}

K8sNamespace KubernetesManager::createNamespace(
    const std::string& clusterId, const std::string& name) {

    K8sNamespace ns;
    ns.namespaceId = "ns-" + std::to_string(
        std::hash<std::string>{}(clusterId + name) & 0xFFFFFF);
    ns.name      = name;
    ns.clusterId = clusterId;
    ns.podCount  = 0;

    if (auto* cluster = findCluster(clusterId))
        cluster->namespaces.push_back(ns);
    return ns;
}

K8sDeployment KubernetesManager::deployApp(
    const std::string& appName, const std::string& clusterId,
    const std::string& ns, const std::string& imageTag,
    DeploymentStrategy strategy, unsigned int replicas) {

    K8sDeployment d;
    d.deploymentId  = "dep-" + std::to_string(
        std::hash<std::string>{}(clusterId + appName + imageTag) & 0xFFFFFF);
    d.appName       = appName;
    d.clusterId     = clusterId;
    d.namespaceName = ns;
    d.imageTag      = imageTag;
    d.strategy      = strategy;
    d.replicaTarget = replicas;
    d.replicaReady  = replicas; // simulate immediate readiness
    d.succeeded     = true;
    _deployments.push_back(d);
    return _deployments.back();
}

bool KubernetesManager::scaleDeployment(
    const std::string& deploymentId, unsigned int newReplicas) {
    for (auto& d : _deployments) {
        if (d.deploymentId == deploymentId) {
            d.replicaTarget = newReplicas;
            d.replicaReady  = newReplicas;
            return true;
        }
    }
    return false;
}

bool KubernetesManager::rollbackDeployment(
    const std::string& deploymentId) {
    for (auto& d : _deployments) {
        if (d.deploymentId == deploymentId) {
            // Production: restore previous imageTag from rollout history
            d.succeeded = true;
            return true;
        }
    }
    return false;
}

K8sCluster* KubernetesManager::findCluster(const std::string& clusterId) {
    for (auto& c : _clusters) if (c.clusterId == clusterId) return &c;
    return nullptr;
}

const std::vector<K8sCluster>&    KubernetesManager::allClusters()    const { return _clusters; }
const std::vector<K8sDeployment>& KubernetesManager::allDeployments() const { return _deployments; }

} // namespace nexus::enterprise::devops
