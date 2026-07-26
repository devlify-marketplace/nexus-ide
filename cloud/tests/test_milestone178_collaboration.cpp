#include <iostream>
#include <cassert>
#include "nexus/cloud/live_session_manager.hpp"
#include "nexus/cloud/presence_manager.hpp"
#include "nexus/cloud/comment_manager.hpp"
#include "nexus/cloud/session_recorder.hpp"

using namespace nexus::cloud;

int main() {
    std::cout << "=== Nexus IDE Milestone 178: Cloud Collaboration Test Suite ===" << std::endl;

    // 1. Live Session Lifecycle (Create / Join / Leave / End)
    std::cout << "[1/5] Testing Live Session Lifecycle (Host/Driver/Observer)..." << std::endl;
    auto session = LiveSessionManager::instance().createSession(
        "dev-alice", "ws-nexus-remote-001", true);
    assert(!session.sessionId.empty());
    assert(session.isActive);
    assert(session.isRecording);
    assert(session.hostAccountId == "dev-alice");
    assert(session.participantIds.size() == 1);

    assert(LiveSessionManager::instance().joinSession(
        session.sessionId, "dev-bob", SessionRole::DRIVER));
    assert(LiveSessionManager::instance().joinSession(
        session.sessionId, "dev-carol", SessionRole::OBSERVER));
    assert(LiveSessionManager::instance().leaveSession(
        session.sessionId, "dev-carol"));
    assert(LiveSessionManager::instance().endSession(session.sessionId));
    std::cout << " -> Live Session Lifecycle OK! (Host + Driver + Observer)" << std::endl;

    // 2. Real-time Presence Awareness
    std::cout << "[2/5] Testing Presence Manager (Cursors, Status, Activity)..." << std::endl;
    UserPresence myPresence;
    myPresence.accountId       = "dev-alice";
    myPresence.currentFile     = "src/engine.cpp";
    myPresence.cursorLine      = 42;
    myPresence.cursorColumn    = 8;
    myPresence.status          = PresenceStatus::TYPING;
    myPresence.currentActivity = "editing";
    assert(PresenceManager::instance().publishPresence(myPresence));

    auto presenceList = PresenceManager::instance().getSessionPresence(session.sessionId);
    assert(presenceList.size() == 3);

    bool aliceFound = false, bobDebugging = false;
    for (const auto& p : presenceList) {
        if (p.accountId == "dev-alice" && p.status == PresenceStatus::TYPING) aliceFound = true;
        if (p.accountId == "dev-bob"   && p.status == PresenceStatus::DEBUGGING) bobDebugging = true;
        assert(!p.currentFile.empty());
    }
    assert(aliceFound);
    assert(bobDebugging);
    assert(PresenceManager::instance().markIdle("dev-carol"));
    std::cout << " -> Presence Manager OK! ("
              << presenceList.size() << " users tracked)" << std::endl;

    // 3. Inline Code Comments (Add / List / Resolve / Mention)
    std::cout << "[3/5] Testing Comment Manager (Inline, Mentions, Resolve)..." << std::endl;
    auto comment = CommentManager::instance().addComment(
        "ws-nexus-remote-001", "dev-alice", "src/engine.cpp", 42,
        "This loop could benefit from SIMD vectorization.");
    assert(!comment.commentId.empty());
    assert(comment.lineNumber == 42);
    assert(!comment.resolved);
    assert(comment.authorId == "dev-alice");

    auto comments = CommentManager::instance().listComments(
        "ws-nexus-remote-001", "src/engine.cpp");
    assert(comments.size() == 3);

    size_t resolvedCount = 0, mentionCount = 0;
    for (const auto& c : comments) {
        if (c.resolved) ++resolvedCount;
        if (!c.mentionedAccountId.empty()) ++mentionCount;
    }
    assert(resolvedCount == 1);   // carol's LGTM is resolved
    assert(mentionCount == 1);    // bob mentioned alice

    assert(CommentManager::instance().resolveComment("cmt-alice-42"));
    std::cout << " -> Comment Manager OK! ("
              << comments.size() << " comments, "
              << resolvedCount << " resolved, "
              << mentionCount << " mentions)" << std::endl;

    // 4. Session Recording (Start / Append / Stop / Export)
    std::cout << "[4/5] Testing Session Recorder (Timeline, Events, Export)..." << std::endl;
    assert(SessionRecorder::instance().startRecording(session.sessionId));

    SessionEvent editEvent{"edit", "dev-alice", "inserted vectorize_loop()", "2026-07-26T14:00:00Z"};
    SessionEvent cmdEvent {"command", "dev-alice", "cmake --build .", "2026-07-26T14:05:00Z"};
    assert(SessionRecorder::instance().appendEvent(session.sessionId, editEvent));
    assert(SessionRecorder::instance().appendEvent(session.sessionId, cmdEvent));

    auto recording = SessionRecorder::instance().stopRecording(session.sessionId);
    assert(!recording.recordingId.empty());
    assert(recording.exportable);
    assert(recording.durationSeconds > 0);
    assert(recording.events.size() >= 4);

    // Verify all event types present
    bool hasEdit = false, hasCommand = false, hasChat = false;
    for (const auto& e : recording.events) {
        if (e.eventType == "edit")    hasEdit    = true;
        if (e.eventType == "command") hasCommand = true;
        if (e.eventType == "chat")    hasChat    = true;
    }
    assert(hasEdit && hasCommand && hasChat);

    assert(SessionRecorder::instance().exportRecording(
        recording.recordingId, "recordings/session-2026-07-26.nexus"));
    std::cout << " -> Session Recorder OK! ("
              << recording.events.size() << " events, "
              << recording.durationSeconds << "s duration)" << std::endl;

    // 5. Backward Compatibility Check
    std::cout << "[5/5] Testing Backward Compatibility..." << std::endl;
    auto s2 = LiveSessionManager::instance().createSession("dev-x", "ws-any", false);
    assert(!s2.isRecording); // recording opt-in respected
    assert(s2.isActive);
    std::cout << " -> Backward Compatibility OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 178: CLOUD COLLABORATION TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
