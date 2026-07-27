#ifndef NEXUS_AI_AST_CONTEXT_COMPRESSOR_HPP
#define NEXUS_AI_AST_CONTEXT_COMPRESSOR_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::ai {

struct CompressedNode {
    std::string filePath;
    std::string symbolKind; // "function", "struct", "class", "impl"
    std::string name;
    size_t startLine{0};
    size_t endLine{0};
    std::string signatureSummary;
};

struct CompressionResult {
    size_t originalTokenEstimate{0};
    size_t compressedTokenEstimate{0};
    double compressionRatio{0.0};
    std::string compressedPromptContext;
    std::vector<CompressedNode> extractedSymbols;
};

class AstContextCompressor {
public:
    AstContextCompressor();
    ~AstContextCompressor();

    CompressionResult compressCodebaseContext(const std::vector<std::string>& sourceFiles, size_t targetTokenBudget = 8000);

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::ai

#endif // NEXUS_AI_AST_CONTEXT_COMPRESSOR_HPP
