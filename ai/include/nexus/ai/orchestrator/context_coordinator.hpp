#ifndef NEXUS_CONTEXT_COORDINATOR_HPP
#define NEXUS_CONTEXT_COORDINATOR_HPP

#include <string>
#include <unordered_map>
#include <mutex>

namespace nexus::ai {

class ContextCoordinator {
public:
    static ContextCoordinator& instance();

    void setSharedContext(const std::string& key, const std::string& value);
    std::string getSharedContext(const std::string& key) const;
    std::string getUnifiedPromptContext() const;

private:
    ContextCoordinator() = default;
    mutable std::mutex m_mutex;
    std::unordered_map<std::string, std::string> m_contextStore;
};

} // namespace nexus::ai

#endif // NEXUS_CONTEXT_COORDINATOR_HPP
