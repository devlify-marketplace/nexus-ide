#ifndef NEXUS_AGENT_MANAGER_HPP
#define NEXUS_AGENT_MANAGER_HPP

#include <string>
#include <vector>
#include <unordered_map>
#include "nexus/ai/tools/tool_registry.hpp"

namespace nexus::ai {

struct AgentRole {
    std::string roleName;
    std::string systemPrompt;
    std::vector<std::string> allowedTools;
};

class AgentManager {
public:
    static AgentManager& instance();

    void registerAgent(const AgentRole& role);
    AgentRole getAgent(const std::string& roleName) const;
    std::vector<std::string> getAvailableRoles() const;
    ToolResult executeAgentTask(const std::string& roleName, const std::string& taskDescription);

private:
    AgentManager();
    std::unordered_map<std::string, AgentRole> m_agents;
};

} // namespace nexus::ai

#endif // NEXUS_AGENT_MANAGER_HPP
