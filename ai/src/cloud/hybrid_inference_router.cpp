#include "nexus/ai/cloud/hybrid_inference_router.hpp"

namespace nexus::ai {

HybridInferenceRouter& HybridInferenceRouter::instance() {
    static HybridInferenceRouter inst;
    return inst;
}

RouteDecision HybridInferenceRouter::route(const std::string& requestContext,
                                             RoutingMode mode,
                                             RoutingStrategy strategy) {
    (void)requestContext;
    RouteDecision decision;
    decision.mode = mode;

    switch (mode) {
    case RoutingMode::LOCAL_ONLY:
        decision.selectedBackend = "local";
        decision.dataWillLeaveDevice = false;
        decision.requiresUserApproval = false;
        decision.rationale = "LOCAL_ONLY mode: inference stays entirely on-device";
        break;
    case RoutingMode::CLOUD_ONLY:
        decision.selectedBackend = "openai";
        decision.dataWillLeaveDevice = true;
        decision.requiresUserApproval = true;
        decision.rationale = "CLOUD_ONLY mode: all inference routed to cloud; user approval required";
        break;
    case RoutingMode::HYBRID:
        if (strategy == RoutingStrategy::LATENCY_AWARE) {
            decision.selectedBackend = "openai";
            decision.dataWillLeaveDevice = true;
            decision.requiresUserApproval = true;
            decision.rationale = "HYBRID/LATENCY: cloud has lower latency for large context requests";
        } else if (strategy == RoutingStrategy::COST_AWARE) {
            decision.selectedBackend = "local";
            decision.dataWillLeaveDevice = false;
            decision.requiresUserApproval = false;
            decision.rationale = "HYBRID/COST: local inference has zero marginal cost";
        } else {
            // PRIVACY_AWARE default
            decision.selectedBackend = "local";
            decision.dataWillLeaveDevice = false;
            decision.requiresUserApproval = false;
            decision.rationale = "HYBRID/PRIVACY: default to local; no data leaves device";
        }
        break;
    case RoutingMode::OFFLINE:
    case RoutingMode::PRIVACY_FIRST:
    default:
        decision.selectedBackend = "local";
        decision.dataWillLeaveDevice = false;
        decision.requiresUserApproval = false;
        decision.rationale = "OFFLINE/PRIVACY_FIRST: forced local-only execution";
        break;
    }
    return decision;
}

} // namespace nexus::ai
