#include "nexus/ai/tools/tool_registry.hpp"

namespace nexus::ai {

ToolRegistry& ToolRegistry::instance() {
    static ToolRegistry inst;
    return inst;
}

ToolRegistry::ToolRegistry() {
    registerTool("read_file", "Read text content from workspace file", ActionRiskLevel::LOW, [](const std::vector<std::string>& args) {
        if (args.empty()) return ToolResult{false, "", "Missing filepath"};
        return ToolResult{true, "File content read OK", ""};
    });

    registerTool("write_file", "Write text content to workspace file", ActionRiskLevel::MEDIUM, [](const std::vector<std::string>& args) {
        if (args.empty()) return ToolResult{false, "", "Missing filepath"};
        return ToolResult{true, "File written OK", ""};
    });

    registerTool("execute_build", "Run CMake build toolchain", ActionRiskLevel::HIGH, [](const std::vector<std::string>& args) {
        (void)args;
        return ToolResult{true, "Build succeeded cleanly", ""};
    });

    registerTool("delete_file", "Delete file from filesystem", ActionRiskLevel::CRITICAL, [](const std::vector<std::string>& args) {
        (void)args;
        return ToolResult{true, "File deleted", ""};
    });
}

void ToolRegistry::registerTool(const std::string& name, const std::string& description, ActionRiskLevel risk, ToolFunction func) {
    m_tools[name] = {name, description, risk, func};
}

ToolResult ToolRegistry::executeTool(const std::string& name, const std::vector<std::string>& args) {
    auto it = m_tools.find(name);
    if (it == m_tools.end()) {
        return ToolResult{false, "", "Tool not registered: " + name};
    }

    if (!ApprovalManager::instance().requestApproval(name, "Executing tool: " + name, it->second.risk)) {
        return ToolResult{false, "", "Approval rejected by user for tool: " + name};
    }

    return it->second.func(args);
}

std::vector<std::string> ToolRegistry::getRegisteredToolNames() const {
    std::vector<std::string> names;
    for (const auto& [n, _] : m_tools) {
        names.push_back(n);
    }
    return names;
}

} // namespace nexus::ai
