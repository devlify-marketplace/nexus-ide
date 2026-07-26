#include "nexus/ai/rag/rag_pipeline.hpp"
#include "nexus/ai/ai_platform.hpp"

namespace nexus::ai {

RAGPipeline& RAGPipeline::instance() {
    static RAGPipeline inst;
    return inst;
}

bool RAGPipeline::initialize(std::unique_ptr<VectorDatabase> vectorDb) {
    if (!vectorDb) {
        m_vectorDb = std::make_unique<SQLiteVectorProvider>();
    } else {
        m_vectorDb = std::move(vectorDb);
    }
    return m_vectorDb->initialize("workspace_vector.db");
}

bool RAGPipeline::indexFile(const std::string& filePath, const std::string& content) {
    if (!m_vectorDb) initialize(nullptr);

    VectorItem item;
    item.id = filePath;
    item.filePath = filePath;
    item.text = content;
    item.embedding = EmbeddingEngine::instance().generateEmbedding(content);

    return m_vectorDb->insertVector(item);
}

RAGContext RAGPipeline::buildAugmentedContext(const std::string& userPrompt, size_t topK) {
    if (!m_vectorDb) initialize(nullptr);

    RAGContext ctx;
    ctx.prompt = userPrompt;

    auto queryVec = EmbeddingEngine::instance().generateEmbedding(userPrompt);
    ctx.retrievedDocs = m_vectorDb->searchNearest(queryVec, topK);

    ctx.augmentedPrompt = "Context from Workspace:\n";
    for (const auto& doc : ctx.retrievedDocs) {
        ctx.augmentedPrompt += "[" + doc.filePath + "]: " + doc.text + "\n";
    }
    ctx.augmentedPrompt += "\nUser Request: " + userPrompt;

    return ctx;
}

std::string RAGPipeline::executeRAGQuery(const std::string& userPrompt) {
    auto ctx = buildAugmentedContext(userPrompt);
    return AIRuntimeManager::instance().generateCompletion(ctx.augmentedPrompt);
}

} // namespace nexus::ai
