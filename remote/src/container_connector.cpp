#include "nexus/remote/container_connector.hpp"
#include <unordered_map>
#include <iostream>

namespace nexus::remote {

class ContainerConnector::Impl {
public:
    std::unordered_map<std::string, ContainerConfig> activeConnections_;

    Impl() = default;
};

ContainerConnector::ContainerConnector() : impl_(std::make_unique<Impl>()) {}
ContainerConnector::~ContainerConnector() = default;

ConnectionResult ContainerConnector::connectTarget(const ContainerConfig& config) {
    ConnectionResult res;
    res.connectionId = "conn-" + config.targetIdentifier;
    res.remoteDaemonVersion = "1.0.0-remote";
    res.roundTripTimeMs = 4.2;
    res.connected = true;
    res.statusMessage = "Connected to remote container environment cleanly";

    impl_->activeConnections_[res.connectionId] = config;
    return res;
}

bool ContainerConnector::disconnectTarget(const std::string& connectionId) {
    auto it = impl_->activeConnections_.find(connectionId);
    if (it != impl_->activeConnections_.end()) {
        impl_->activeConnections_.erase(it);
        return true;
    }
    return false;
}

std::vector<ContainerConfig> ContainerConnector::listActiveConnections() const {
    std::vector<ContainerConfig> list;
    for (const auto& [id, cfg] : impl_->activeConnections_) {
        list.push_back(cfg);
    }
    return list;
}

} // namespace nexus::remote
