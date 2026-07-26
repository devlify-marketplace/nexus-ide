#ifndef NEXUS_TOOL_REGISTRY_HPP
#define NEXUS_TOOL_REGISTRY_HPP

#include <string>
#include <vector>
#include <functional>
#include <unordered_map>
#include "nexus/ai/agents/approval_manager.hpp"

namespace nexus::ai {

struct ToolResult {
    bool success{false};
    std::string output;
    std::string errorMessage;
};

using ToolFunction = std::function<ToolResult(const std::vector<std::string>& args)>;

struct ToolDefinition {
    std::string name;
    std::string description;
    ActionRiskLevel risk;
    ToolFunction func;
};

class ToolRegistry {
public:
    static ToolRegistry& instance();

    void registerTool(const std::string& name, const std::string& description, ActionRiskLevel risk, ToolFunction func);
    ToolResult executeTool(const std::string& name, const std::vector<std::string>& args);
    std::vector<std::string> getRegisteredToolNames() const;

private:
    ToolRegistry();
    std::unordered_map<std::string, ToolDefinition> m_tools;
};

} // namespace nexus::ai

#endif // NEXUS_TOOL_REGISTRY_HPP
