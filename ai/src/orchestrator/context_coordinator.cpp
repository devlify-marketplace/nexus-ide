#include "nexus/ai/orchestrator/context_coordinator.hpp"

namespace nexus::ai {

ContextCoordinator& ContextCoordinator::instance() {
    static ContextCoordinator inst;
    return inst;
}

void ContextCoordinator::setSharedContext(const std::string& key, const std::string& value) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_contextStore[key] = value;
}

std::string ContextCoordinator::getSharedContext(const std::string& key) const {
    std::lock_guard<std::mutex> lock(m_mutex);
    auto it = m_contextStore.find(key);
    if (it != m_contextStore.end()) return it->second;
    return "";
}

std::string ContextCoordinator::getUnifiedPromptContext() const {
    std::lock_guard<std::mutex> lock(m_mutex);
    std::string prompt = "=== Orchestrated Shared Context ===\n";
    for (const auto& [k, v] : m_contextStore) {
        prompt += "[" + k + "]: " + v + "\n";
    }
    return prompt;
}

} // namespace nexus::ai
