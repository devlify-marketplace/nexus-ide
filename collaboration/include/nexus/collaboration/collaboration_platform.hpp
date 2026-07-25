#ifndef NEXUS_COLLABORATION_PLATFORM_HPP
#define NEXUS_COLLABORATION_PLATFORM_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::collaboration {

struct UserPresence {
    std::string userId;
    std::string displayName;
    std::string activeFile;
    std::size_t cursorLine;
    bool isTyping;
};

class CollaborationSessionManager {
public:
    static CollaborationSessionManager& instance();
    std::string createSession(const std::string& workspaceId);
    bool joinSession(const std::string& sessionId, const std::string& userId);
    [[nodiscard]] std::size_t getParticipantCount() const { return m_participants.size(); }
private:
    CollaborationSessionManager() = default;
    std::vector<std::string> m_participants;
};

class LiveEditingCRDTEngine {
public:
    void applyRemoteEdit(const std::string& fileId, std::size_t offset, const std::string& text);
    [[nodiscard]] std::string getSynchronizedContent(const std::string& fileId) const;
private:
    std::unordered_map<std::string, std::string> m_fileContents;
};

class WebRTCVoiceVideoEngine {
public:
    static WebRTCVoiceVideoEngine& instance();
    bool startVoiceCall(const std::string& sessionId);
    bool startScreenShare(const std::string& sessionId);
    [[nodiscard]] bool isVoiceActive() const { return m_voiceActive; }
private:
    WebRTCVoiceVideoEngine() = default;
    bool m_voiceActive{false};
};

class AIPairProgrammingPlatform {
public:
    std::string generateSharedSuggestion(const std::string& codeSnippet);
};

} // namespace nexus::collaboration

#endif // NEXUS_COLLABORATION_PLATFORM_HPP
