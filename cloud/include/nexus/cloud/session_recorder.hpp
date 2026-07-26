#ifndef NEXUS_SESSION_RECORDER_HPP
#define NEXUS_SESSION_RECORDER_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct SessionEvent {
    std::string eventType; // "edit", "cursor", "command", "chat"
    std::string accountId;
    std::string payload;
    std::string timestamp;
};

struct SessionRecording {
    std::string recordingId;
    std::string sessionId;
    std::vector<SessionEvent> events;
    size_t durationSeconds{0};
    bool exportable{true};
};

class SessionRecorder {
public:
    static SessionRecorder& instance();

    bool startRecording(const std::string& sessionId);
    bool appendEvent(const std::string& sessionId, const SessionEvent& event);
    SessionRecording stopRecording(const std::string& sessionId);
    bool exportRecording(const std::string& recordingId,
                          const std::string& outputPath);

private:
    SessionRecorder() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_SESSION_RECORDER_HPP
