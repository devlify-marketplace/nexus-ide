#ifndef NEXUS_NEURAL_COMPLETION_ENGINE_HPP
#define NEXUS_NEURAL_COMPLETION_ENGINE_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::neural_completion {

struct CompletionCandidate {
    std::string completionText;
    double probabilityScore{0.98};
    size_t tokenLength{12};
    std::string detailLabel;
};

struct CompletionRequest {
    std::string filePath;
    size_t line{0};
    size_t column{0};
    std::string linePrefix;
    std::string lineSuffix;
};

class NeuralCompletionEngine {
public:
    NeuralCompletionEngine();
    ~NeuralCompletionEngine();

    std::vector<CompletionCandidate> predictCompletion(const CompletionRequest& request);
    double getAverageLatencyMs() const;

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::neural_completion

#endif // NEXUS_NEURAL_COMPLETION_ENGINE_HPP
