#include "nexus/ai/memory/memory_manager.hpp"
#include <chrono>

namespace nexus::ai {

MemoryManager& MemoryManager::instance() {
    static MemoryManager inst;
    return inst;
}

void MemoryManager::addConversation(const std::string& sender, const std::string& message) {
    std::lock_guard<std::mutex> lock(m_mutex);
    uint64_t ts = std::chrono::duration_cast<std::chrono::milliseconds>(
        std::chrono::system_clock::now().time_since_epoch()).count();
    m_conversationHistory.push_back({sender, message, ts});
}

std::vector<ChatMessage> MemoryManager::getConversationHistory(size_t limit) const {
    std::lock_guard<std::mutex> lock(m_mutex);
    if (m_conversationHistory.size() <= limit) {
        return m_conversationHistory;
    }
    return std::vector<ChatMessage>(m_conversationHistory.end() - limit, m_conversationHistory.end());
}

void MemoryManager::pinContext(const std::string& key, const std::string& value) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_pinnedContext[key] = value;
}

std::string MemoryManager::getPinnedContext(const std::string& key) const {
    std::lock_guard<std::mutex> lock(m_mutex);
    auto it = m_pinnedContext.find(key);
    if (it != m_pinnedContext.end()) {
        return it->second;
    }
    return "";
}

void MemoryManager::recordArchitectureDecision(const std::string& decision) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_architectureDecisions.push_back(decision);
}

std::vector<std::string> MemoryManager::getArchitectureDecisions() const {
    std::lock_guard<std::mutex> lock(m_mutex);
    return m_architectureDecisions;
}

void MemoryManager::clearHistory() {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_conversationHistory.clear();
    m_pinnedContext.clear();
    m_architectureDecisions.clear();
}

} // namespace nexus::ai
