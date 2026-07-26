#ifndef NEXUS_RAG_PIPELINE_HPP
#define NEXUS_RAG_PIPELINE_HPP

#include <string>
#include <vector>
#include <memory>
#include "nexus/ai/vector/vector_database.hpp"
#include "nexus/ai/rag/embedding_engine.hpp"

namespace nexus::ai {

struct RAGContext {
    std::string prompt;
    std::vector<VectorItem> retrievedDocs;
    std::string augmentedPrompt;
};

class RAGPipeline {
public:
    static RAGPipeline& instance();

    bool initialize(std::unique_ptr<VectorDatabase> vectorDb);
    bool indexFile(const std::string& filePath, const std::string& content);
    RAGContext buildAugmentedContext(const std::string& userPrompt, size_t topK = 3);
    std::string executeRAGQuery(const std::string& userPrompt);

private:
    RAGPipeline() = default;
    std::unique_ptr<VectorDatabase> m_vectorDb;
};

} // namespace nexus::ai

#endif // NEXUS_RAG_PIPELINE_HPP
