#include "nexus/enterprise/devops/pipeline_manager.hpp"
#include <algorithm>

namespace nexus::enterprise::devops {

PipelineManager& PipelineManager::instance() {
    static PipelineManager inst;
    return inst;
}

Pipeline PipelineManager::createPipeline(
    const std::string& name,
    PipelineType type,
    const std::string& orgId,
    const std::string& workspaceId,
    const std::vector<PipelineStage>& stages) {

    Pipeline p;
    p.pipelineId  = "pipe-" + std::to_string(
        std::hash<std::string>{}(orgId + name) & 0xFFFFFF);
    p.name        = name;
    p.type        = type;
    p.orgId       = orgId;
    p.workspaceId = workspaceId;
    p.stages      = stages;
    p.status      = PipelineStatus::idle;
    p.currentStageIndex = 0;
    p.totalDurationMs   = 0;
    _pipelines.push_back(p);
    return _pipelines.back();
}

bool PipelineManager::startPipeline(const std::string& pipelineId) {
    auto* p = findPipeline(pipelineId);
    if (!p || p->stages.empty()) return false;
    p->currentStageIndex = 0;
    p->stages[0].status  = StageStatus::running;
    // Check if first stage needs approval
    p->status = p->stages[0].requiresApproval
        ? PipelineStatus::awaitingApproval
        : PipelineStatus::running;
    return true;
}

bool PipelineManager::approveStage(const std::string& pipelineId) {
    auto* p = findPipeline(pipelineId);
    if (!p || p->status != PipelineStatus::awaitingApproval) return false;
    p->stages[p->currentStageIndex].status = StageStatus::passed;
    p->stages[p->currentStageIndex].durationMs = 120;
    p->currentStageIndex++;
    if (p->currentStageIndex >= p->stages.size()) {
        p->status = PipelineStatus::succeeded;
    } else {
        auto& next = p->stages[p->currentStageIndex];
        next.status = StageStatus::running;
        p->status   = next.requiresApproval
            ? PipelineStatus::awaitingApproval
            : PipelineStatus::running;
    }
    return true;
}

bool PipelineManager::failPipeline(const std::string& pipelineId) {
    auto* p = findPipeline(pipelineId);
    if (!p) return false;
    if (p->currentStageIndex < p->stages.size())
        p->stages[p->currentStageIndex].status = StageStatus::failed;
    p->status = PipelineStatus::failed;
    return true;
}

bool PipelineManager::cancelPipeline(const std::string& pipelineId) {
    auto* p = findPipeline(pipelineId);
    if (!p) return false;
    p->status = PipelineStatus::cancelled;
    return true;
}

bool PipelineManager::rollbackPipeline(const std::string& pipelineId) {
    auto* p = findPipeline(pipelineId);
    if (!p || p->status != PipelineStatus::failed) return false;
    // Reset all stages and re-queue as rollback type
    for (auto& s : p->stages) s.status = StageStatus::idle;
    p->currentStageIndex = 0;
    p->type   = PipelineType::rollback;
    p->status = PipelineStatus::idle;
    return true;
}

Pipeline* PipelineManager::findPipeline(const std::string& id) {
    for (auto& p : _pipelines) if (p.pipelineId == id) return &p;
    return nullptr;
}

const std::vector<Pipeline>& PipelineManager::allPipelines() const {
    return _pipelines;
}

size_t PipelineManager::successfulCount() const {
    return static_cast<size_t>(std::count_if(
        _pipelines.begin(), _pipelines.end(),
        [](const Pipeline& p) { return p.status == PipelineStatus::succeeded; }));
}

} // namespace nexus::enterprise::devops
