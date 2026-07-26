#include <cstdint>
#include "nexus/cloud/secure_tunnel_manager.hpp"

namespace nexus::cloud {

SecureTunnelManager& SecureTunnelManager::instance() {
    static SecureTunnelManager inst;
    return inst;
}

SecureTunnel SecureTunnelManager::openTunnel(const std::string& remoteHost,
                                               uint16_t localPort,
                                               uint16_t remotePort,
                                               TunnelType type) {
    SecureTunnel tunnel;
    tunnel.tunnelId      = "tun-" + remoteHost + "-" + std::to_string(localPort);
    tunnel.type          = type;
    tunnel.remoteHost    = remoteHost;
    tunnel.localPort     = localPort;
    tunnel.remotePort    = remotePort;
    tunnel.isActive      = true;
    tunnel.autoReconnect = true;
    return tunnel;
}

bool SecureTunnelManager::closeTunnel(const std::string& tunnelId) {
    (void)tunnelId;
    return true;
}

bool SecureTunnelManager::reconnectTunnel(const std::string& tunnelId) {
    (void)tunnelId;
    return true;
}

} // namespace nexus::cloud
