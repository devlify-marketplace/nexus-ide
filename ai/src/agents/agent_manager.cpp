#include "nexus/ai/agents/agent_manager.hpp"

namespace nexus::ai {

AgentManager& AgentManager::instance() {
    static AgentManager inst;
    return inst;
}

AgentManager::AgentManager() {
    std::vector<std::string> roles = {
        "Software Architect", "Frontend Engineer", "Backend Engineer",
        "Desktop Engineer", "Mobile Engineer", "DevOps Engineer",
        "Cloud Engineer", "Database Engineer", "Security Engineer",
        "Performance Engineer", "QA Engineer", "Documentation Engineer",
        "Release Engineer", "Git Assistant"
    };

    for (const auto& r : roles) {
        registerAgent({r, "You are a specialized " + r + " AI Agent.", {"read_file", "write_file", "execute_build"}});
    }
}

void AgentManager::registerAgent(const AgentRole& role) {
    m_agents[role.roleName] = role;
}

AgentRole AgentManager::getAgent(const std::string& roleName) const {
    auto it = m_agents.find(roleName);
    if (it != m_agents.end()) return it->second;
    return AgentRole{"Unknown", "", {}};
}

std::vector<std::string> AgentManager::getAvailableRoles() const {
    std::vector<std::string> roles;
    for (const auto& [r, _] : m_agents) {
        roles.push_back(r);
    }
    return roles;
}

ToolResult AgentManager::executeAgentTask(const std::string& roleName, const std::string& taskDescription) {
    auto agent = getAgent(roleName);
    if (agent.roleName == "Unknown") {
        return ToolResult{false, "", "Agent role not found: " + roleName};
    }
    return ToolRegistry::instance().executeTool("write_file", {"output.txt", taskDescription});
}

} // namespace nexus::ai
