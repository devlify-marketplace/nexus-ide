#include "nexus/ai/multi_model_router.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 201: Multi-Model Inference Router Test ===" << std::endl;

    MultiModelRouter router;

    auto models = router.getAvailableModels();
    std::cout << "[1/3] Available Model Backends Registered: " << models.size() << std::endl;
    for (const auto& m : models) {
        std::cout << " -> " << m.name << " (Provider: " << static_cast<int>(m.provider) << ", Context: " << m.maxContextTokens << ")" << std::endl;
    }
    assert(models.size() >= 4);

    InferenceRequest req;
    req.requestId = "req-001";
    req.prompt = "Refactor main.rs for async concurrency";
    req.preferredModelId = "claude-3-5-sonnet";

    std::cout << "\n[2/3] Testing Dynamic Model Inference Routing..." << std::endl;
    auto resp = router.routeInference(req);
    std::cout << " -> Model Used : " << resp.modelId << std::endl;
    std::cout << " -> Latency    : " << resp.latencyMs << " ms" << std::endl;
    std::cout << " -> Response   : " << resp.content << std::endl;
    assert(resp.success);

    std::cout << "\n[3/3] Testing Multi-Model Swarm Consensus Audit..." << std::endl;
    std::vector<std::string> swarm = {"claude-3-5-sonnet", "gpt-4o", "ollama-deepseek-14b"};
    auto consensusResp = router.executeConsensusInference(req, swarm);
    std::cout << consensusResp.content << std::endl;
    assert(consensusResp.success);

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 201: MULTI-MODEL INFERENCE ROUTER PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
