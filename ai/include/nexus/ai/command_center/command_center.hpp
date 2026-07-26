#ifndef NEXUS_COMMAND_CENTER_HPP
#define NEXUS_COMMAND_CENTER_HPP

#include <string>
#include "nexus/ai/command_center/command_router.hpp"

namespace nexus::ai {

class CommandCenter {
public:
    static CommandCenter& instance();

    ExecutionRouteResult processNaturalLanguageInput(const std::string& input);

private:
    CommandCenter() = default;
};

} // namespace nexus::ai

#endif // NEXUS_COMMAND_CENTER_HPP
