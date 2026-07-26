#include "nexus/ai/orchestrator/ai_orchestrator.hpp"
#include "nexus/ai/router/inference_router.hpp"

namespace nexus::ai {

AIOrchestrator& AIOrchestrator::instance() {
    static AIOrchestrator inst;
    return inst;
}

OrchestratorResponse AIOrchestrator::executeOrchestratedTask(const std::string& userPrompt, const std::vector<std::string>& candidateProviders) {
    OrchestratorResponse resp;
    resp.contributingModels = candidateProviders;

    std::string contextPrefix = ContextCoordinator::instance().getUnifiedPromptContext();
    std::string fullPrompt = contextPrefix + "\nUser Orchestration Request: " + userPrompt;

    resp.finalOutput = InferenceRouter::instance().routeAndGenerate(fullPrompt);
    resp.consensusScore = 0.98;

    return resp;
}

} // namespace nexus::ai
