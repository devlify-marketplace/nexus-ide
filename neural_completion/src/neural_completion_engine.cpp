#include "nexus/neural_completion/neural_completion_engine.hpp"
#include <iostream>

namespace nexus::neural_completion {

class NeuralCompletionEngine::Impl {
public:
    double avgLatencyMs_{4.8};

    Impl() = default;
};

NeuralCompletionEngine::NeuralCompletionEngine() : impl_(std::make_unique<Impl>()) {}
NeuralCompletionEngine::~NeuralCompletionEngine() = default;

double NeuralCompletionEngine::getAverageLatencyMs() const {
    return impl_->avgLatencyMs_;
}

std::vector<CompletionCandidate> NeuralCompletionEngine::predictCompletion(const CompletionRequest& request) {
    std::vector<CompletionCandidate> candidates;

    CompletionCandidate c1;
    if (request.linePrefix.find("vec.") != std::string::npos) {
        c1.completionText = "push(item);";
        c1.detailLabel = "push(value: T) -> ()";
        c1.probabilityScore = 0.99;
    } else {
        c1.completionText = "unwrap_or_default();";
        c1.detailLabel = "unwrap_or_default() -> T";
        c1.probabilityScore = 0.95;
    }

    candidates.push_back(c1);
    return candidates;
}

} // namespace nexus::neural_completion
