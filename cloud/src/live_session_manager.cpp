#include "nexus/cloud/live_session_manager.hpp"

namespace nexus::cloud {

LiveSessionManager& LiveSessionManager::instance() {
    static LiveSessionManager inst;
    return inst;
}

LiveSession LiveSessionManager::createSession(const std::string& hostId,
                                               const std::string& workspaceId,
                                               bool enableRecording) {
    LiveSession session;
    session.sessionId       = "session-" + hostId + "-" + workspaceId;
    session.hostAccountId   = hostId;
    session.workspaceId     = workspaceId;
    session.isActive        = true;
    session.isRecording     = enableRecording;
    session.participantIds  = {hostId};
    return session;
}

bool LiveSessionManager::joinSession(const std::string& sessionId,
                                      const std::string& participantId,
                                      SessionRole role) {
    (void)sessionId;
    (void)participantId;
    (void)role;
    return true;
}

bool LiveSessionManager::leaveSession(const std::string& sessionId,
                                       const std::string& participantId) {
    (void)sessionId;
    (void)participantId;
    return true;
}

bool LiveSessionManager::endSession(const std::string& sessionId) {
    (void)sessionId;
    return true;
}

} // namespace nexus::cloud
