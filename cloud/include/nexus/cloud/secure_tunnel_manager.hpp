#ifndef NEXUS_SECURE_TUNNEL_MANAGER_HPP
#define NEXUS_SECURE_TUNNEL_MANAGER_HPP

#include <cstdint>
#include <string>

namespace nexus::cloud {

enum class TunnelType { SSH_FORWARD, SSH_REVERSE, TLS };

struct SecureTunnel {
    std::string tunnelId;
    TunnelType type{TunnelType::SSH_FORWARD};
    std::string remoteHost;
    uint16_t localPort{0};
    uint16_t remotePort{0};
    bool isActive{false};
    bool autoReconnect{true};
};

class SecureTunnelManager {
public:
    static SecureTunnelManager& instance();

    SecureTunnel openTunnel(const std::string& remoteHost,
                              uint16_t localPort,
                              uint16_t remotePort,
                              TunnelType type = TunnelType::SSH_FORWARD);
    bool closeTunnel(const std::string& tunnelId);
    bool reconnectTunnel(const std::string& tunnelId);

private:
    SecureTunnelManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_SECURE_TUNNEL_MANAGER_HPP
