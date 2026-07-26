#include "nexus/ai/debugging/fix_recommendation_engine.hpp"

namespace nexus::ai {

FixRecommendationEngine& FixRecommendationEngine::instance() {
    static FixRecommendationEngine inst;
    return inst;
}

std::vector<FixRecommendation> FixRecommendationEngine::generateFixes(const std::string& diagnosticSummary) {
    (void)diagnosticSummary;
    return {
        {
            "Initialize index in constructor before use",
            "--- a/src/vector/vector_database.cpp\n+++ b/src/vector/vector_database.cpp\n-VectorDatabase::VectorDatabase() {}\n+VectorDatabase::VectorDatabase() {\n+    m_index = std::make_unique<FaissIndex>();\n+}",
            0.05,
            true
        },
        {
            "Add null guard before dereferencing m_index",
            "--- a/src/vector/vector_database.cpp\n+++ b/src/vector/vector_database.cpp\n+if (!m_index) return {};\n auto results = m_index->query(embedding);",
            0.02,
            true
        }
    };
}

} // namespace nexus::ai
