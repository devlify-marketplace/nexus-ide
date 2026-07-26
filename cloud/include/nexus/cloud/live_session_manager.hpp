#ifndef NEXUS_LIVE_SESSION_MANAGER_HPP
#define NEXUS_LIVE_SESSION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

enum class SessionRole { HOST, DRIVER, NAVIGATOR, OBSERVER };

struct LiveSession {
    std::string sessionId;
    std::string hostAccountId;
    std::string workspaceId;
    std::vector<std::string> participantIds;
    bool isActive{false};
    bool isRecording{false};
};

class LiveSessionManager {
public:
    static LiveSessionManager& instance();

    LiveSession createSession(const std::string& hostId,
                               const std::string& workspaceId,
                               bool enableRecording = false);
    bool joinSession(const std::string& sessionId,
                      const std::string& participantId,
                      SessionRole role = SessionRole::OBSERVER);
    bool leaveSession(const std::string& sessionId,
                       const std::string& participantId);
    bool endSession(const std::string& sessionId);

private:
    LiveSessionManager() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_LIVE_SESSION_MANAGER_HPP
