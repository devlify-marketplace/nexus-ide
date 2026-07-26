#ifndef NEXUS_COMMAND_ROUTER_HPP
#define NEXUS_COMMAND_ROUTER_HPP

#include <string>
#include "nexus/ai/nlp/intent_engine.hpp"

namespace nexus::ai {

struct ExecutionRouteResult {
    bool dispatched{false};
    std::string targetSubsystem; // "Editor", "Git", "Debugger", "CMake", "Cloud"
    std::string responseSummary;
};

class CommandRouter {
public:
    static CommandRouter& instance();

    ExecutionRouteResult routeCommand(const ExtractedParameters& extractedParams);

private:
    CommandRouter() = default;
};

} // namespace nexus::ai

#endif // NEXUS_COMMAND_ROUTER_HPP
