#include "nexus/ai/vector/vector_database.hpp"
#include <cmath>
#include <algorithm>

namespace nexus::ai {

static float cosineSimilarity(const std::vector<float>& a, const std::vector<float>& b) {
    if (a.size() != b.size() || a.empty()) return 0.0f;
    float dot = 0.0f, normA = 0.0f, normB = 0.0f;
    for (size_t i = 0; i < a.size(); ++i) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    if (normA == 0.0f || normB == 0.0f) return 0.0f;
    return dot / (std::sqrt(normA) * std::sqrt(normB));
}

bool SQLiteVectorProvider::initialize(const std::string& dbPath) {
    (void)dbPath;
    m_storage.clear();
    return true;
}

bool SQLiteVectorProvider::insertVector(const VectorItem& item) {
    m_storage.push_back(item);
    return true;
}

bool SQLiteVectorProvider::insertBatch(const std::vector<VectorItem>& items) {
    m_storage.insert(m_storage.end(), items.begin(), items.end());
    return true;
}

std::vector<VectorItem> SQLiteVectorProvider::searchNearest(const std::vector<float>& queryVector, size_t topK) {
    std::vector<VectorItem> results = m_storage;
    for (auto& item : results) {
        item.score = cosineSimilarity(queryVector, item.embedding);
    }
    std::sort(results.begin(), results.end(), [](const VectorItem& a, const VectorItem& b) {
        return a.score > b.score;
    });
    if (results.size() > topK) {
        results.resize(topK);
    }
    return results;
}

bool SQLiteVectorProvider::clear() {
    m_storage.clear();
    return true;
}

bool FAISSProvider::initialize(const std::string& dbPath) {
    (void)dbPath;
    m_storage.clear();
    return true;
}

bool FAISSProvider::insertVector(const VectorItem& item) {
    m_storage.push_back(item);
    return true;
}

bool FAISSProvider::insertBatch(const std::vector<VectorItem>& items) {
    m_storage.insert(m_storage.end(), items.begin(), items.end());
    return true;
}

std::vector<VectorItem> FAISSProvider::searchNearest(const std::vector<float>& queryVector, size_t topK) {
    std::vector<VectorItem> results = m_storage;
    for (auto& item : results) {
        item.score = cosineSimilarity(queryVector, item.embedding);
    }
    std::sort(results.begin(), results.end(), [](const VectorItem& a, const VectorItem& b) {
        return a.score > b.score;
    });
    if (results.size() > topK) {
        results.resize(topK);
    }
    return results;
}

bool FAISSProvider::clear() {
    m_storage.clear();
    return true;
}

} // namespace nexus::ai
