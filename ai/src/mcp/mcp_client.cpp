#include "nexus/ai/mcp/mcp_client.hpp"

namespace nexus::ai {

MCPClient::MCPClient(MCPServerDescriptor desc) : m_desc(std::move(desc)) {}

bool MCPClient::connect() {
    m_desc.isConnected = true;
    return true;
}

bool MCPClient::disconnect() {
    m_desc.isConnected = false;
    return true;
}

std::string MCPClient::callTool(const std::string& toolName, const std::string& jsonParams) {
    if (!m_desc.isConnected) return "";
    return "MCP Tool Execution Result from [" + m_desc.name + "]: tool " + toolName + " params " + jsonParams;
}

MCPServerDescriptor MCPClient::getDescriptor() const {
    return m_desc;
}

} // namespace nexus::ai
