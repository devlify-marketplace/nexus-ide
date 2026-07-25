#include <iostream>
#include <cassert>
#include "nexus/ai/ai_platform.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Phase 8: AI Platform & Voice Assistant Test Suite ===" << std::endl;

    // 1. AI Runtime Manager
    std::cout << "[1/4] Testing AI Runtime Manager (Local/Cloud/Hybrid)..." << std::endl;
    AIRuntimeManager::instance().setExecutionMode(ExecutionMode::Local);
    assert(AIRuntimeManager::instance().getExecutionMode() == ExecutionMode::Local);
    std::string res = AIRuntimeManager::instance().generateCompletion("Refactor code");
    assert(!res.empty());
    std::cout << " -> AI Runtime Manager OK!" << std::endl;

    // 2. Voice Assistant Engine
    std::cout << "[2/4] Testing Voice STT Whisper & TTS Piper Engine..." << std::endl;
    std::vector<uint8_t> dummyAudio = {1, 2, 3, 4};
    std::string stt = VoiceAssistant::instance().transcribeAudio(dummyAudio);
    assert(stt == "Build the project with CMake");
    auto tts = VoiceAssistant::instance().synthesizeSpeech("Build complete");
    assert(!tts.empty());
    std::cout << " -> Voice Assistant OK!" << std::endl;

    // 3. 12-Agent Swarm Orchestrator
    std::cout << "[3/4] Testing 12-Role AI Agent Swarm..." << std::endl;
    assert(AIAgentSwarm::instance().getAgentCount() == 12);
    std::string plan = AIAgentSwarm::instance().dispatchTask("Architect", "Design database schema");
    assert(plan.find("Architect Agent") != std::string::npos);
    std::cout << " -> AI Agent Swarm OK!" << std::endl;

    // 4. RAG Engine
    std::cout << "[4/4] Testing Vector RAG Semantic Context Retrieval..." << std::endl;
    RAGEngine rag;
    rag.indexWorkspace("/workspace");
    auto matches = rag.queryContext("RuntimeManager");
    assert(!matches.empty());
    std::cout << " -> Vector RAG Engine OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 8: AI PLATFORM & VOICE ASSISTANT TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
