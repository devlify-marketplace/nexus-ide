#ifndef NEXUS_HYBRID_INFERENCE_ROUTER_HPP
#define NEXUS_HYBRID_INFERENCE_ROUTER_HPP

#include <string>

namespace nexus::ai {

enum class RoutingMode {
    LOCAL_ONLY,
    CLOUD_ONLY,
    HYBRID,
    OFFLINE,
    PRIVACY_FIRST   // never sends code; uses local always
};

enum class RoutingStrategy {
    LATENCY_AWARE,
    COST_AWARE,
    PRIVACY_AWARE,
    AUTO_FAILOVER
};

struct RouteDecision {
    std::string selectedBackend; // "local", "openai", "anthropic", "azure"
    RoutingMode mode;
    std::string rationale;
    bool dataWillLeaveDevice{false};
    bool requiresUserApproval{false};
};

class HybridInferenceRouter {
public:
    static HybridInferenceRouter& instance();

    RouteDecision route(const std::string& requestContext,
                         RoutingMode mode,
                         RoutingStrategy strategy = RoutingStrategy::PRIVACY_AWARE);

private:
    HybridInferenceRouter() = default;
};

} // namespace nexus::ai

#endif // NEXUS_HYBRID_INFERENCE_ROUTER_HPP
