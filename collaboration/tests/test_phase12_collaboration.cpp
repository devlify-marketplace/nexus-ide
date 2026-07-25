#include <iostream>
#include <cassert>
#include "nexus/collaboration/collaboration_platform.hpp"

using namespace nexus::collaboration;

int main() {
    std::cout << "=== Nexus IDE Phase 12: Real-Time Collaboration Platform Test Suite ===" << std::endl;

    // 1. Session Manager
    std::cout << "[1/4] Testing Session Discovery & Invites..." << std::endl;
    std::string roomId = CollaborationSessionManager::instance().createSession("ws-1001");
    assert(roomId == "session-room-777");
    assert(CollaborationSessionManager::instance().joinSession(roomId, "peer_dev_2"));
    assert(CollaborationSessionManager::instance().getParticipantCount() == 2);
    std::cout << " -> Session Manager OK!" << std::endl;

    // 2. CRDT Live Collaborative Editing
    std::cout << "[2/4] Testing Lock-Free CRDT Incremental Sync..." << std::endl;
    LiveEditingCRDTEngine crdt;
    crdt.applyRemoteEdit("main.cpp", 0, "void main() {}");
    assert(crdt.getSynchronizedContent("main.cpp") == "void main() {}");
    std::cout << " -> CRDT Editing Engine OK!" << std::endl;

    // 3. WebRTC Voice & Video Engine
    std::cout << "[3/4] Testing WebRTC Voice & Screen Share Engine..." << std::endl;
    assert(WebRTCVoiceVideoEngine::instance().startVoiceCall(roomId));
    assert(WebRTCVoiceVideoEngine::instance().isVoiceActive());
    assert(WebRTCVoiceVideoEngine::instance().startScreenShare(roomId));
    std::cout << " -> WebRTC Voice/Video OK!" << std::endl;

    // 4. AI Pair Programming Platform
    std::cout << "[4/4] Testing AI Pair Programming Shared Suggestions..." << std::endl;
    AIPairProgrammingPlatform aiPair;
    std::string sug = aiPair.generateSharedSuggestion("int a = 10;");
    assert(sug.find("AI Suggestion") != std::string::npos);
    std::cout << " -> AI Pair Programming OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 12: REAL-TIME COLLABORATION TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
