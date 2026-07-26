#ifndef NEXUS_AI_ORCHESTRATOR_HPP
#define NEXUS_AI_ORCHESTRATOR_HPP

#include <string>
#include <vector>
#include "nexus/ai/orchestrator/context_coordinator.hpp"

namespace nexus::ai {

struct OrchestratorResponse {
    std::string finalOutput;
    std::vector<std::string> contributingModels;
    double consensusScore{1.0};
};

class AIOrchestrator {
public:
    static AIOrchestrator& instance();

    OrchestratorResponse executeOrchestratedTask(const std::string& userPrompt, const std::vector<std::string>& candidateProviders = {"ollama", "llama.cpp"});

private:
    AIOrchestrator() = default;
};

} // namespace nexus::ai

#endif // NEXUS_AI_ORCHESTRATOR_HPP
