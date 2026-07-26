#include <iostream>
#include <cassert>
#include "nexus/ai/cicd/pipeline_manager.hpp"
#include "nexus/ai/devops/container_manager.hpp"
#include "nexus/ai/devops/release_manager.hpp"
#include "nexus/ai/devops/devops_manager.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 163: AI DevOps Platform Test Suite ===" << std::endl;

    // 1. CI/CD GitHub Actions Pipeline Generation
    std::cout << "[1/4] Testing CI/CD Pipeline Generator & Parser..." << std::endl;
    std::string workflow = PipelineManager::instance().generateGitHubActionsWorkflow("CMake");
    assert(!workflow.empty());

    auto jobs = PipelineManager::instance().parsePipelineJobs(workflow);
    assert(jobs.size() == 2);
    assert(jobs[0].isPassing);
    std::cout << " -> CI/CD Pipeline Generator OK!" << std::endl;

    // 2. Container Image Generator & Inspection
    std::cout << "[2/4] Testing Dockerfile Generation & Image Inspection..." << std::endl;
    std::string dockerfile = ContainerManager::instance().generateDockerfile("C++20");
    assert(!dockerfile.empty());

    auto spec = ContainerManager::instance().inspectImage("nexus-ide:latest");
    assert(spec.estimatedSizeBytes > 0);
    std::cout << " -> Container Platform OK!" << std::endl;

    // 3. Automated Semantic Release Packaging
    std::cout << "[3/4] Testing Automated Release Notes & SHA-256 Package Packaging..." << std::endl;
    auto rel = ReleaseManager::instance().prepareRelease("v1.63.0");
    assert(rel.version == "v1.63.0");
    assert(!rel.sha256Checksum.empty());
    assert(rel.artifacts.size() == 2);
    std::cout << " -> Release Automation OK!" << std::endl;

    // 4. Cloud Deployment Trigger
    std::cout << "[4/4] Testing DevOps Cloud Deployment Trigger..." << std::endl;
    assert(DevOpsManager::instance().triggerCloudDeployment("staging"));
    std::cout << " -> Cloud Deployment Trigger OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 163: AI DEVOPS PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
