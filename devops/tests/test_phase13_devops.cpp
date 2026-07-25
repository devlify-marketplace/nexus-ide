#include <iostream>
#include <cassert>
#include "nexus/devops/devops_platform.hpp"

using namespace nexus::devops;

int main() {
    std::cout << "=== Nexus IDE Phase 13: DevOps Platform & Kubernetes Test Suite ===" << std::endl;

    // 1. Docker Engine Manager
    std::cout << "[1/4] Testing Docker Container Platform..." << std::endl;
    auto containers = DockerPlatformManager::instance().listContainers();
    assert(!containers.empty());
    assert(containers[0].name == "nexus-redis");
    assert(DockerPlatformManager::instance().buildImage("Dockerfile", "nexus/app:v1.0"));
    std::cout << " -> Docker Platform OK!" << std::endl;

    // 2. Kubernetes Cluster Explorer
    std::cout << "[2/4] Testing Kubernetes Pod & Deployment Explorer..." << std::endl;
    auto pods = KubernetesPlatform::instance().getPods("default");
    assert(!pods.empty());
    assert(pods[0].status == "Running");
    assert(KubernetesPlatform::instance().applyManifest("kind: Deployment"));
    std::cout << " -> Kubernetes Platform OK!" << std::endl;

    // 3. Terraform Infrastructure Engine
    std::cout << "[3/4] Testing Terraform Infrastructure Plan & Apply..." << std::endl;
    TerraformEngine tf;
    std::string plan = tf.planInfrastructure("./infra");
    assert(plan.find("Plan:") != std::string::npos);
    assert(tf.applyInfrastructure("./infra"));
    std::cout << " -> Terraform Engine OK!" << std::endl;

    // 4. CI/CD Pipeline Orchestrator
    std::cout << "[4/4] Testing CI/CD Pipeline Trigger & Logs..." << std::endl;
    CICDPipelineOrchestrator cicd;
    assert(cicd.triggerPipeline("gh-actions-build"));
    std::string logs = cicd.getPipelineLogs("gh-actions-build");
    assert(!logs.empty());
    std::cout << " -> CI/CD Pipeline OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 13: DEVOPS & KUBERNETES PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
