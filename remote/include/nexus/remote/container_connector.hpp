#ifndef NEXUS_REMOTE_CONTAINER_CONNECTOR_HPP
#define NEXUS_REMOTE_CONTAINER_CONNECTOR_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::remote {

enum class ConnectionTarget {
    SshHost,
    DockerContainer,
    KubernetesPod
};

struct ContainerConfig {
    ConnectionTarget targetType{ConnectionTarget::DockerContainer};
    std::string targetIdentifier; // Host, Container ID, or Pod Name
    std::string user;
    uint16_t port{22};
    std::string remoteWorkspacePath;
    bool tlsEnabled{true};
};

struct ConnectionResult {
    bool connected{true};
    std::string connectionId;
    std::string remoteDaemonVersion;
    double roundTripTimeMs{0.0};
    std::string statusMessage;
};

class ContainerConnector {
public:
    ContainerConnector();
    ~ContainerConnector();

    ConnectionResult connectTarget(const ContainerConfig& config);
    bool disconnectTarget(const std::string& connectionId);
    std::vector<ContainerConfig> listActiveConnections() const;

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::remote

#endif // NEXUS_REMOTE_CONTAINER_CONNECTOR_HPP
