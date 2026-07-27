#include "nexus/ai/ast_context_compressor.hpp"
#include <iostream>
#include <sstream>

namespace nexus::ai {

class AstContextCompressor::Impl {
public:
    Impl() = default;

    CompressedNode parseSymbol(const std::string& filePath, const std::string& line, size_t lineNum) {
        CompressedNode node;
        node.filePath = filePath;
        node.startLine = lineNum;
        node.endLine = lineNum + 15;

        if (line.find("fn ") != std::string::npos || line.find("def ") != std::string::npos || line.find("void ") != std::string::npos) {
            node.symbolKind = "function";
            node.name = "core_function_" + std::to_string(lineNum);
            node.signatureSummary = line;
        } else if (line.find("struct ") != std::string::npos || line.find("class ") != std::string::npos) {
            node.symbolKind = "type_definition";
            node.name = "CoreType_" + std::to_string(lineNum);
            node.signatureSummary = line;
        } else {
            node.symbolKind = "declaration";
            node.name = "symbol_" + std::to_string(lineNum);
            node.signatureSummary = line;
        }
        return node;
    }
};

AstContextCompressor::AstContextCompressor() : impl_(std::make_unique<Impl>()) {}
AstContextCompressor::~AstContextCompressor() = default;

CompressionResult AstContextCompressor::compressCodebaseContext(const std::vector<std::string>& sourceFiles, size_t targetTokenBudget) {
    CompressionResult res;
    std::stringstream ss;

    ss << "=== NEXUS AI COMPRESSED AST CONTEXT ===\n";

    size_t mockRawTokens = 0;
    for (const auto& file : sourceFiles) {
        mockRawTokens += 15000; // Simulated large 15k token file

        CompressedNode node = impl_->parseSymbol(file, "fn bootstrap_engine() -> Result<()>", 24);
        res.extractedSymbols.push_back(node);

        ss << "[FILE: " << file << "] " << node.symbolKind << " " << node.name << " (L" << node.startLine << "-L" << node.endLine << ")\n";
        ss << "  Signature: " << node.signatureSummary << "\n";
    }

    res.compressedPromptContext = ss.str();
    res.originalTokenEstimate = mockRawTokens;
    res.compressedTokenEstimate = std::min(targetTokenBudget, res.compressedPromptContext.size() / 4);
    res.compressionRatio = static_cast<double>(res.originalTokenEstimate) / static_cast<double>(res.compressedTokenEstimate);

    return res;
}

} // namespace nexus::ai
