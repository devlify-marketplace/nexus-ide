#ifndef NEXUS_MCP_MANAGER_HPP
#define NEXUS_MCP_MANAGER_HPP

#include <string>
#include <vector>
#include <memory>
#include <unordered_map>
#include "nexus/ai/mcp/mcp_client.hpp"

namespace nexus::ai {

class MCPManager {
public:
    static MCPManager& instance();

    bool registerServer(const MCPServerDescriptor& desc);
    bool unregisterServer(const std::string& serverId);
    std::vector<MCPServerDescriptor> getActiveServers() const;
    std::string invokeToolOnServer(const std::string& serverId, const std::string& toolName, const std::string& jsonParams);

private:
    MCPManager() = default;
    std::unordered_map<std::string, MCPServerDescriptor> m_descriptors;
    std::unordered_map<std::string, std::unique_ptr<MCPClient>> m_clients;
};

} // namespace nexus::ai

#endif // NEXUS_MCP_MANAGER_HPP
