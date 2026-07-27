#include "nexus/neural_completion/neural_completion_engine.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::neural_completion;

int main() {
    std::cout << "=== Nexus IDE Milestone 212: Sub-10ms Neural Code Completion Engine Test ===" << std::endl;

    NeuralCompletionEngine engine;

    CompletionRequest req;
    req.filePath = "/root/src/main.rs";
    req.line = 15;
    req.column = 8;
    req.linePrefix = "vec.";

    std::cout << "[1/2] Predicting High-Probability Neural Inline Completion..." << std::endl;
    auto predictions = engine.predictCompletion(req);
    assert(!predictions.empty());
    std::cout << " -> Predicted Inline Fix : " << predictions[0].completionText << std::endl;
    std::cout << " -> Detail Signature    : " << predictions[0].detailLabel << std::endl;
    std::cout << " -> Probability Score   : " << (predictions[0].probabilityScore * 100) << "%" << std::endl;
    assert(predictions[0].probabilityScore > 0.90);

    std::cout << "\n[2/2] Auditing Real-Time Inference Latency Budget (< 10ms)..." << std::endl;
    double latency = engine.getAverageLatencyMs();
    std::cout << " -> Inference Latency    : " << latency << " ms" << std::endl;
    assert(latency < 10.0);
    std::cout << " -> SLA Performance      : PASSED (< 10ms SLA) ✅" << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 212: NEURAL COMPLETION ENGINE PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
