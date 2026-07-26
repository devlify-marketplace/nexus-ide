#ifndef NEXUS_INFERENCE_ROUTER_HPP
#define NEXUS_INFERENCE_ROUTER_HPP

#include <string>
#include "nexus/ai/router/provider_registry.hpp"

namespace nexus::ai {

enum class ExecutionMode {
    LOCAL_ONLY,
    CLOUD_ONLY,
    HYBRID_PREFER_LOCAL,
    OFFLINE
};

class InferenceRouter {
public:
    static InferenceRouter& instance();

    void setExecutionMode(ExecutionMode mode);
    ExecutionMode getExecutionMode() const;

    std::string routeAndGenerate(const std::string& prompt, const std::string& preferredProviderId = "");

private:
    InferenceRouter() = default;
    ExecutionMode m_mode{ExecutionMode::HYBRID_PREFER_LOCAL};
};

} // namespace nexus::ai

#endif // NEXUS_INFERENCE_ROUTER_HPP
