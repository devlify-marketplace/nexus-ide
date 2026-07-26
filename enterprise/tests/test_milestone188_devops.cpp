#include <iostream>
#include <cassert>
#include "nexus/enterprise/devops/pipeline_manager.hpp"
#include "nexus/enterprise/devops/gitops_manager.hpp"
#include "nexus/enterprise/devops/kubernetes_manager.hpp"
#include "nexus/enterprise/devops/release_recovery_manager.hpp"

using namespace nexus::enterprise::devops;

int main() {
    std::cout << "=== Nexus IDE Milestone 188: Enterprise DevOps Platform ===" << std::endl;

    // 1. Pipeline Manager ─────────────────────────────────────────────────
    std::cout << "[1/4] Testing PipelineManager (CI/CD lifecycle)..." << std::endl;
    auto& pipeMgr = PipelineManager::instance();

    // Build pipeline: compile → test → deploy (approval-gated)
    const std::vector<PipelineStage> stages = {
        {"s1", "Compile",               StageStatus::idle, false},
        {"s2", "Unit Tests",            StageStatus::idle, false},
        {"s3", "Deploy to Production",  StageStatus::idle, true }, // gate
    };
    auto pipe = pipeMgr.createPipeline("nexus-ci", PipelineType::build,
                                        "org-nexus", "ws-nexus-001", stages);
    assert(!pipe.pipelineId.empty());
    assert(pipe.status == PipelineStatus::idle);
    assert(pipe.stages.size() == 3);

    assert(pipeMgr.startPipeline(pipe.pipelineId));
    // Stage 1 has no gate → running
    assert(pipeMgr.findPipeline(pipe.pipelineId)->status == PipelineStatus::running);

    // Manually advance to approval stage (simulating stages 1+2 passing)
    pipeMgr.findPipeline(pipe.pipelineId)->currentStageIndex = 2;
    pipeMgr.findPipeline(pipe.pipelineId)->status =
        PipelineStatus::awaitingApproval;

    assert(pipeMgr.approveStage(pipe.pipelineId));
    assert(pipeMgr.findPipeline(pipe.pipelineId)->status == PipelineStatus::succeeded);
    assert(pipeMgr.successfulCount() == 1);

    // Fail + rollback
    auto pipe2 = pipeMgr.createPipeline("nexus-rollback", PipelineType::deployment,
                                         "org-nexus", "ws-nexus-001", stages);
    assert(pipeMgr.startPipeline(pipe2.pipelineId));
    assert(pipeMgr.failPipeline(pipe2.pipelineId));
    assert(pipeMgr.findPipeline(pipe2.pipelineId)->status == PipelineStatus::failed);
    assert(pipeMgr.rollbackPipeline(pipe2.pipelineId));
    assert(pipeMgr.findPipeline(pipe2.pipelineId)->type == PipelineType::rollback);
    assert(pipeMgr.findPipeline(pipe2.pipelineId)->status == PipelineStatus::idle);

    // Cancel
    auto pipe3 = pipeMgr.createPipeline("nexus-cancel", PipelineType::test,
                                         "org-nexus", "ws-nexus-001", stages);
    assert(pipeMgr.startPipeline(pipe3.pipelineId));
    assert(pipeMgr.cancelPipeline(pipe3.pipelineId));
    assert(pipeMgr.findPipeline(pipe3.pipelineId)->status == PipelineStatus::cancelled);

    std::cout << " -> PipelineManager OK! (create/start/approve/fail/rollback/cancel)" << std::endl;

    // 2. GitOps Manager ───────────────────────────────────────────────────
    std::cout << "[2/4] Testing GitOpsManager (drift detection, sync, promotion)..." << std::endl;
    auto& gitops = GitOpsManager::instance();

    auto app = gitops.registerApp("nexus-platform",
                                   "org-nexus",
                                   "https://github.com/nexus/platform.git",
                                   "main",
                                   "k8s/overlays/staging",
                                   GitOpsEnvironment::staging);
    assert(!app.appId.empty());
    assert(app.driftStatus == DriftStatus::unknown);
    assert(app.syncRevision == 0);

    assert(gitops.syncApp(app.appId));
    assert(gitops.findApp(app.appId)->driftStatus == DriftStatus::clean);
    assert(gitops.findApp(app.appId)->syncRevision == 1);

    // Simulate config drift then reconcile
    assert(gitops.detectDrift(app.appId));
    assert(gitops.findApp(app.appId)->driftStatus == DriftStatus::drifted);
    assert(gitops.reconcile(app.appId));
    assert(gitops.findApp(app.appId)->driftStatus == DriftStatus::clean);
    assert(gitops.findApp(app.appId)->syncRevision == 2);

    // Promote staging → production
    auto promo = gitops.promoteEnvironment(app.appId,
                                            GitOpsEnvironment::staging,
                                            GitOpsEnvironment::production,
                                            "user-alice");
    assert(promo.succeeded);
    assert(promo.fromEnv == GitOpsEnvironment::staging);
    assert(promo.toEnv   == GitOpsEnvironment::production);
    assert(gitops.findApp(app.appId)->environment == GitOpsEnvironment::production);

    // Reconcile requires drifted state — clean state returns false
    assert(!gitops.reconcile(app.appId));

    std::cout << " -> GitOpsManager OK! (register/sync/detectDrift/reconcile/promote)" << std::endl;

    // 3. Kubernetes Manager ───────────────────────────────────────────────
    std::cout << "[3/4] Testing KubernetesManager (cluster/ns/deploy/scale/rollback)..." << std::endl;
    auto& k8s = KubernetesManager::instance();

    auto cluster = k8s.registerCluster("nexus-prod-cluster", "us-east-1", "aws", 12);
    assert(!cluster.clusterId.empty());
    assert(cluster.health    == ClusterHealth::healthy);
    assert(cluster.nodeCount == 12);

    auto ns = k8s.createNamespace(cluster.clusterId, "nexus-app");
    assert(!ns.namespaceId.empty());
    assert(ns.name == "nexus-app");
    assert(k8s.findCluster(cluster.clusterId)->namespaces.size() == 1);

    // Rolling update deployment
    auto dep1 = k8s.deployApp("nexus-api", cluster.clusterId, "nexus-app",
                               "nexus-api:v2.1.0",
                               DeploymentStrategy::rollingUpdate, 3);
    assert(dep1.succeeded);
    assert(dep1.replicaReady == 3);
    assert(dep1.strategy == DeploymentStrategy::rollingUpdate);

    // Canary deployment
    auto dep2 = k8s.deployApp("nexus-api-canary", cluster.clusterId, "nexus-app",
                               "nexus-api:v2.2.0-canary",
                               DeploymentStrategy::canary, 1);
    assert(dep2.strategy == DeploymentStrategy::canary);

    // Blue-green deployment
    auto dep3 = k8s.deployApp("nexus-api-bg", cluster.clusterId, "nexus-app",
                               "nexus-api:v2.2.0",
                               DeploymentStrategy::blueGreen, 4);
    assert(dep3.strategy == DeploymentStrategy::blueGreen);

    // Scale
    assert(k8s.scaleDeployment(dep1.deploymentId, 6));
    for (const auto& d : k8s.allDeployments()) {
        if (d.deploymentId == dep1.deploymentId) {
            assert(d.replicaTarget == 6 && d.replicaReady == 6);
            break;
        }
    }

    // Rollback
    assert(k8s.rollbackDeployment(dep2.deploymentId));
    assert(k8s.allDeployments().size() >= 3);

    std::cout << " -> KubernetesManager OK! (cluster/ns/rolling+canary+bluegreen/scale/rollback)" << std::endl;

    // 4. Release + Recovery Manager ──────────────────────────────────────
    std::cout << "[4/4] Testing ReleaseManager & RecoveryManager..." << std::endl;
    auto& relMgr = ReleaseManager::instance();
    auto& recMgr = RecoveryManager::instance();

    // Release lifecycle: draft → staged → released
    auto rel = relMgr.createRelease("2.1.0", "org-nexus", "ws-nexus-001",
                                     ReleaseChannel::stable,
                                     "Nexus Platform v2.1.0 — GA release");
    assert(!rel.releaseId.empty());
    assert(rel.status == ReleaseStatus::draft);
    assert(rel.channel == ReleaseChannel::stable);

    assert(relMgr.stageRelease(rel.releaseId));
    assert(relMgr.findRelease(rel.releaseId)->status == ReleaseStatus::staged);

    assert(relMgr.approveRelease(rel.releaseId, "user-cto"));
    assert(relMgr.findRelease(rel.releaseId)->status == ReleaseStatus::released);
    assert(relMgr.findRelease(rel.releaseId)->approvedBy == "user-cto");
    assert(relMgr.releasedCount() == 1);

    // Cannot stage an already-released release
    assert(!relMgr.stageRelease(rel.releaseId));

    // Rollback + deprecate
    auto rel2 = relMgr.createRelease("2.2.0-rc1", "org-nexus", "ws-nexus-001",
                                      ReleaseChannel::rc, "RC release");
    assert(relMgr.stageRelease(rel2.releaseId));
    assert(relMgr.rollbackRelease(rel2.releaseId));
    assert(relMgr.findRelease(rel2.releaseId)->status == ReleaseStatus::rolledBack);

    assert(relMgr.deprecateRelease(rel.releaseId));
    assert(relMgr.findRelease(rel.releaseId)->status == ReleaseStatus::deprecated);

    // Recovery jobs
    auto job1 = recMgr.initiateRecovery(RecoveryType::deploymentRollback,
                                         dep2.deploymentId, "org-nexus");
    assert(!job1.jobId.empty());
    assert(job1.status == RecoveryStatus::inProgress);

    assert(recMgr.completeRecovery(job1.jobId));
    assert(recMgr.allJobs().front().status == RecoveryStatus::succeeded);
    assert(recMgr.allJobs().front().durationMs == 250);
    assert(recMgr.succeededCount() == 1);

    auto job2 = recMgr.initiateRecovery(RecoveryType::clusterRecovery,
                                         cluster.clusterId, "org-nexus");
    assert(recMgr.failRecovery(job2.jobId));
    assert(recMgr.allJobs()[1].status == RecoveryStatus::failed);
    assert(recMgr.succeededCount() == 1); // still 1 — job2 failed

    std::cout << " -> ReleaseManager & RecoveryManager OK! "
                 "(draft→staged→released/rollback/deprecate; initiate/complete/fail)"
              << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 188: ENTERPRISE DEVOPS PLATFORM PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;
    return 0;
}
