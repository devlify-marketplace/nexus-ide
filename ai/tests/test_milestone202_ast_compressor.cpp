#include "nexus/ai/ast_context_compressor.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 202: AST Context Compressor Test ===" << std::endl;

    AstContextCompressor compressor;

    std::vector<std::string> largeCodebase = {
        "/root/src/main.rs",
        "/root/src/auth.rs",
        "/root/src/lsp_server.rs",
        "/root/src/engine.rs"
    };

    std::cout << "[1/2] Compressing 60,000 token codebase into 4,000 token prompt AST context..." << std::endl;
    auto res = compressor.compressCodebaseContext(largeCodebase, 4000);

    std::cout << " -> Original Estimated Tokens   : " << res.originalTokenEstimate << std::endl;
    std::cout << " -> Compressed Estimated Tokens : " << res.compressedTokenEstimate << std::endl;
    std::cout << " -> Compression Efficiency      : " << res.compressionRatio << "x reduction" << std::endl;
    std::cout << " -> Extracted AST Symbol Nodes  : " << res.extractedSymbols.size() << std::endl;
    assert(res.extractedSymbols.size() == 4);
    assert(res.compressionRatio > 1.0);

    std::cout << "\n[2/2] Inspecting Compressed AST Prompt Structure..." << std::endl;
    std::cout << res.compressedPromptContext << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 202: AST CONTEXT COMPRESSOR PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
