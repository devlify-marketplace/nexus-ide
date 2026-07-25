#ifndef NEXUS_AI_PLATFORM_HPP
#define NEXUS_AI_PLATFORM_HPP

#include <string>
#include <vector>
#include <unordered_map>
#include <cstdint>

namespace nexus::ai {

enum class ExecutionMode { Local, Cloud, Hybrid };

class AIRuntimeManager {
public:
    static AIRuntimeManager& instance();
    void setExecutionMode(ExecutionMode mode) { m_mode = mode; }
    [[nodiscard]] ExecutionMode getExecutionMode() const { return m_mode; }
    std::string generateCompletion(const std::string& prompt);
private:
    AIRuntimeManager() = default;
    ExecutionMode m_mode{ExecutionMode::Local};
};

class VoiceAssistant {
public:
    static VoiceAssistant& instance();
    std::string transcribeAudio(const std::vector<uint8_t>& audioPcm);
    std::vector<uint8_t> synthesizeSpeech(const std::string& text);
};

class AIAgentSwarm {
public:
    static AIAgentSwarm& instance();
    std::string dispatchTask(const std::string& agentRole, const std::string& taskDescription);
    [[nodiscard]] std::size_t getAgentCount() const { return 12; }
};

class RAGEngine {
public:
    void indexWorkspace(const std::string& workspacePath);
    std::vector<std::string> queryContext(const std::string& query);
};

} // namespace nexus::ai

#endif // NEXUS_AI_PLATFORM_HPP
