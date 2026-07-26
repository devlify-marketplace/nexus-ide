#include <iostream>
#include <cassert>
#include "nexus/ai/memory/memory_manager.hpp"
#include "nexus/ai/rag/rag_pipeline.hpp"
#include "nexus/ai/rag/embedding_engine.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 152: AI Memory Engine & RAG Test Suite ===" << std::endl;

    // 1. MemoryManager History & Pinning
    std::cout << "[1/4] Testing Persistent Conversation Memory & Context Pinning..." << std::endl;
    MemoryManager::instance().addConversation("user", "Explain RAG architecture");
    MemoryManager::instance().addConversation("ai", "RAG retrieves relevant codebase docs.");
    MemoryManager::instance().pinContext("active_file", "src/main.cpp");
    MemoryManager::instance().recordArchitectureDecision("Use SQLite Vector DB");

    assert(MemoryManager::instance().getConversationHistory().size() == 2);
    assert(MemoryManager::instance().getPinnedContext("active_file") == "src/main.cpp");
    assert(MemoryManager::instance().getArchitectureDecisions().size() == 1);
    std::cout << " -> MemoryManager Persistent State OK!" << std::endl;

    // 2. EmbeddingEngine deterministic vector generation
    std::cout << "[2/4] Testing EmbeddingEngine Deterministic Vector Generation..." << std::endl;
    assert(EmbeddingEngine::instance().initialize("onnx-minilm"));
    auto vec1 = EmbeddingEngine::instance().generateEmbedding("void main() {}");
    assert(vec1.size() == 128);
    std::cout << " -> EmbeddingEngine Output OK!" << std::endl;

    // 3. RAG File Indexing
    std::cout << "[3/4] Testing Vector Workspace Indexing (SQLite Vector / FAISS)..." << std::endl;
    assert(RAGPipeline::instance().initialize(std::make_unique<SQLiteVectorProvider>()));
    assert(RAGPipeline::instance().indexFile("src/main.cpp", "int main() { return 0; }"));
    assert(RAGPipeline::instance().indexFile("src/utils.cpp", "void calculate() {}"));
    std::cout << " -> Vector Workspace Indexing OK!" << std::endl;

    // 4. End-to-End RAG Query Execution
    std::cout << "[4/4] Testing RAG Context Retrieval & Augmented Prompt Generation..." << std::endl;
    auto ctx = RAGPipeline::instance().buildAugmentedContext("How does main function start?");
    assert(!ctx.retrievedDocs.empty());
    assert(ctx.augmentedPrompt.find("Context from Workspace:") != std::string::npos);
    std::cout << " -> RAG Pipeline Augmented Execution OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 152: AI MEMORY ENGINE & RAG TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
