#include "nexus/ai/mcp/mcp_manager.hpp"

namespace nexus::ai {

MCPManager& MCPManager::instance() {
    static MCPManager inst;
    return inst;
}

bool MCPManager::registerServer(const MCPServerDescriptor& desc) {
    auto client = std::make_unique<MCPClient>(desc);
    if (!client->connect()) return false;

    m_descriptors[desc.id] = client->getDescriptor();
    m_clients[desc.id] = std::move(client);
    return true;
}

bool MCPManager::unregisterServer(const std::string& serverId) {
    auto it = m_clients.find(serverId);
    if (it != m_clients.end()) {
        it->second->disconnect();
        m_clients.erase(it);
        m_descriptors.erase(serverId);
        return true;
    }
    return false;
}

std::vector<MCPServerDescriptor> MCPManager::getActiveServers() const {
    std::vector<MCPServerDescriptor> list;
    for (const auto& [_, desc] : m_descriptors) {
        list.push_back(desc);
    }
    return list;
}

std::string MCPManager::invokeToolOnServer(const std::string& serverId, const std::string& toolName, const std::string& jsonParams) {
    auto it = m_clients.find(serverId);
    if (it != m_clients.end()) {
        return it->second->callTool(toolName, jsonParams);
    }
    return "";
}

} // namespace nexus::ai
