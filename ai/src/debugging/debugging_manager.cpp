#include "nexus/ai/debugging/debugging_manager.hpp"

namespace nexus::ai {

DebuggingManager& DebuggingManager::instance() {
    static DebuggingManager inst;
    return inst;
}

bool DebuggingManager::initializeDebugSession(const std::string& workspacePath) {
    (void)workspacePath;
    return true;
}

} // namespace nexus::ai
