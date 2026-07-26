#ifndef NEXUS_MEMORY_MANAGER_HPP
#define NEXUS_MEMORY_MANAGER_HPP

#include <string>
#include <vector>
#include <unordered_map>
#include <mutex>

namespace nexus::ai {

struct ChatMessage {
    std::string sender;
    std::string content;
    uint64_t timestamp;
};

class MemoryManager {
public:
    static MemoryManager& instance();

    void addConversation(const std::string& sender, const std::string& message);
    std::vector<ChatMessage> getConversationHistory(size_t limit = 50) const;

    void pinContext(const std::string& key, const std::string& value);
    std::string getPinnedContext(const std::string& key) const;

    void recordArchitectureDecision(const std::string& decision);
    std::vector<std::string> getArchitectureDecisions() const;

    void clearHistory();

private:
    MemoryManager() = default;
    mutable std::mutex m_mutex;
    std::vector<ChatMessage> m_conversationHistory;
    std::unordered_map<std::string, std::string> m_pinnedContext;
    std::vector<std::string> m_architectureDecisions;
};

} // namespace nexus::ai

#endif // NEXUS_MEMORY_MANAGER_HPP
