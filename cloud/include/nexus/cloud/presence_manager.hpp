#ifndef NEXUS_PRESENCE_MANAGER_HPP
#define NEXUS_PRESENCE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

enum class PresenceStatus { ONLINE, IDLE, TYPING, DEBUGGING, OFFLINE };

struct UserPresence {
    std::string accountId;
    std::string currentFile;
    size_t cursorLine{0};
    size_t cursorColumn{0};
    PresenceStatus status{PresenceStatus::ONLINE};
    std::string currentActivity; // "editing", "debugging", "reviewing"
};

class PresenceManager {
public:
    static PresenceManager& instance();

    bool publishPresence(const UserPresence& presence);
    std::vector<UserPresence> getSessionPresence(const std::string& sessionId);
    bool markIdle(const std::string& accountId);

private:
    PresenceManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_PRESENCE_MANAGER_HPP
