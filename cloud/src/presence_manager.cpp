#include "nexus/cloud/presence_manager.hpp"

namespace nexus::cloud {

PresenceManager& PresenceManager::instance() {
    static PresenceManager inst;
    return inst;
}

bool PresenceManager::publishPresence(const UserPresence& presence) {
    (void)presence;
    return true;
}

std::vector<UserPresence> PresenceManager::getSessionPresence(const std::string& sessionId) {
    (void)sessionId;
    return {
        {"dev-alice", "src/engine.cpp", 42,  8,  PresenceStatus::TYPING,    "editing"},
        {"dev-bob",   "src/main.cpp",   18,  1,  PresenceStatus::DEBUGGING, "debugging"},
        {"dev-carol", "docs/README.md", 5,   0,  PresenceStatus::ONLINE,    "reviewing"},
    };
}

bool PresenceManager::markIdle(const std::string& accountId) {
    (void)accountId;
    return true;
}

} // namespace nexus::cloud
