#include "nexus/ai/rag/embedding_engine.hpp"

namespace nexus::ai {

EmbeddingEngine& EmbeddingEngine::instance() {
    static EmbeddingEngine inst;
    return inst;
}

bool EmbeddingEngine::initialize(const std::string& modelPath) {
    m_modelPath = modelPath;
    clearCache();
    return true;
}

std::vector<float> EmbeddingEngine::generateEmbedding(const std::string& text) {
    std::lock_guard<std::mutex> lock(m_cacheMutex);
    auto it = m_embeddingCache.find(text);
    if (it != m_embeddingCache.end()) {
        return it->second;
    }

    // Modern deterministic embedding hash mapping
    std::vector<float> vec(128, 0.0f);
    for (size_t i = 0; i < text.size(); ++i) {
        vec[i % 128] += static_cast<float>(text[i]) / 255.0f;
    }

    m_embeddingCache[text] = vec;
    return vec;
}

std::vector<std::vector<float>> EmbeddingEngine::generateBatchEmbeddings(const std::vector<std::string>& texts) {
    std::vector<std::vector<float>> batch;
    batch.reserve(texts.size());
    for (const auto& txt : texts) {
        batch.push_back(generateEmbedding(txt));
    }
    return batch;
}

void EmbeddingEngine::clearCache() {
    std::lock_guard<std::mutex> lock(m_cacheMutex);
    m_embeddingCache.clear();
}

} // namespace nexus::ai
