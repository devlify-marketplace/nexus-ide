#include <iostream>
#include <cassert>
#include "nexus/ai/stt/speech_recognizer.hpp"
#include "nexus/ai/tts/speech_synthesizer.hpp"
#include "nexus/ai/voice/wake_word_engine.hpp"
#include "nexus/ai/voice/voice_command_dispatcher.hpp"
#include "nexus/ai/voice/audio_device_manager.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 155: AI Voice Platform Test Suite ===" << std::endl;

    // 1. STT Speech Recognition
    std::cout << "[1/5] Testing Speech Recognition (Whisper.cpp PCM Stream)..." << std::endl;
    assert(SpeechRecognizer::instance().initialize("whisper-base.bin"));
    std::vector<uint8_t> dummyPcm(1000, 0x12);
    std::string text = SpeechRecognizer::instance().transcribe(dummyPcm);
    assert(!text.empty());
    std::cout << " -> STT Speech Recognition OK!" << std::endl;

    // 2. TTS Speech Synthesis
    std::cout << "[2/5] Testing Speech Synthesis (Piper / ONNX WAV Generator)..." << std::endl;
    assert(SpeechSynthesizer::instance().initialize("piper-voice.onnx"));
    auto wav = SpeechSynthesizer::instance().synthesize("Build succeeded.");
    assert(wav.size() >= 12);
    std::cout << " -> TTS Speech Synthesis OK!" << std::endl;

    // 3. Wake Word Engine
    std::cout << "[3/5] Testing 'Hey Nexus' Wake Word Hotword Detector..." << std::endl;
    bool detected = false;
    WakeWordEngine::instance().initialize("Hey Nexus");
    WakeWordEngine::instance().setWakeWordCallback([&detected](const std::string& word) {
        (void)word;
        detected = true;
    });
    WakeWordEngine::instance().processAudioChunk(dummyPcm);
    assert(detected);
    std::cout << " -> Wake Word Engine OK!" << std::endl;

    // 4. Voice Command Dispatcher
    std::cout << "[4/5] Testing Natural Voice Command Dispatcher..." << std::endl;
    auto cmdRes = VoiceCommandDispatcher::instance().dispatchVoiceQuery("Build the project with CMake");
    assert(cmdRes.recognized);
    assert(cmdRes.commandType == "EXECUTE_BUILD");
    std::cout << " -> Voice Command Dispatcher OK!" << std::endl;

    // 5. Audio Devices Manager
    std::cout << "[5/5] Verifying Audio Input/Output Device Management..." << std::endl;
    auto inputs = AudioDeviceManager::instance().getAvailableInputDevices();
    auto outputs = AudioDeviceManager::instance().getAvailableOutputDevices();
    assert(!inputs.empty());
    assert(!outputs.empty());
    std::cout << " -> Audio Device Manager OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 155: AI VOICE PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
