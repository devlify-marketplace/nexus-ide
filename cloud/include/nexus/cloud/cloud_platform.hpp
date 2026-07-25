#ifndef NEXUS_CLOUD_PLATFORM_HPP
#define NEXUS_CLOUD_PLATFORM_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

enum class ConnectionType { SSH, Docker, WSL, DevContainer };

class RemoteDevManager {
public:
    static RemoteDevManager& instance();
    bool connectRemoteHost(ConnectionType type, const std::string& hostUri);
    [[nodiscard]] bool isConnected() const { return m_connected; }
private:
    RemoteDevManager() = default;
    bool m_connected{false};
};

class CloudWorkspaceSync {
public:
    static CloudWorkspaceSync& instance();
    bool syncWorkspace(const std::string& workspaceId);
    [[nodiscard]] std::string getSyncStatus() const { return m_status; }
private:
    CloudWorkspaceSync() = default;
    std::string m_status{"Synced"};
};

class EnterpriseAuthManager {
public:
    static EnterpriseAuthManager& instance();
    bool authenticateSAML(const std::string& providerUrl, const std::string& token);
    [[nodiscard]] bool isAuthenticated() const { return m_authenticated; }
private:
    EnterpriseAuthManager() = default;
    bool m_authenticated{false};
};

} // namespace nexus::cloud

#endif // NEXUS_CLOUD_PLATFORM_HPP
