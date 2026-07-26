#ifndef NEXUS_MCP_CLIENT_HPP
#define NEXUS_MCP_CLIENT_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::ai {

enum class MCPTransport {
    STDIO,
    HTTP,
    HTTPS,
    WEBSOCKET,
    NAMED_PIPES,
    UNIX_SOCKET
};

struct MCPServerDescriptor {
    std::string id;
    std::string name;
    MCPTransport transport;
    std::string endpoint;
    bool isConnected{false};
    std::vector<std::string> capabilities;
};

class MCPClient {
public:
    explicit MCPClient(MCPServerDescriptor desc);
    bool connect();
    bool disconnect();
    std::string callTool(const std::string& toolName, const std::string& jsonParams);
    MCPServerDescriptor getDescriptor() const;

private:
    MCPServerDescriptor m_desc;
};

} // namespace nexus::ai

#endif // NEXUS_MCP_CLIENT_HPP
