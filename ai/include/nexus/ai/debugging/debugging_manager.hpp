#ifndef NEXUS_DEBUGGING_MANAGER_HPP
#define NEXUS_DEBUGGING_MANAGER_HPP

#include <string>

namespace nexus::ai {

class DebuggingManager {
public:
    static DebuggingManager& instance();

    bool initializeDebugSession(const std::string& workspacePath);

private:
    DebuggingManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DEBUGGING_MANAGER_HPP
