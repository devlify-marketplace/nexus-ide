#ifndef NEXUS_EMBEDDING_ENGINE_HPP
#define NEXUS_EMBEDDING_ENGINE_HPP

#include <string>
#include <vector>
#include <unordered_map>
#include <mutex>

namespace nexus::ai {

class EmbeddingEngine {
public:
    static EmbeddingEngine& instance();

    bool initialize(const std::string& modelPath);
    std::vector<float> generateEmbedding(const std::string& text);
    std::vector<std::vector<float>> generateBatchEmbeddings(const std::vector<std::string>& texts);
    void clearCache();

private:
    EmbeddingEngine() = default;
    std::string m_modelPath;
    std::unordered_map<std::string, std::vector<float>> m_embeddingCache;
    std::mutex m_cacheMutex;
};

} // namespace nexus::ai

#endif // NEXUS_EMBEDDING_ENGINE_HPP
