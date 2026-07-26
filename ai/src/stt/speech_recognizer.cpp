#include "nexus/ai/stt/speech_recognizer.hpp"

namespace nexus::ai {

SpeechRecognizer& SpeechRecognizer::instance() {
    static SpeechRecognizer inst;
    return inst;
}

bool SpeechRecognizer::initialize(const std::string& modelPath) {
    (void)modelPath;
    m_initialized = true;
    return true;
}

std::string SpeechRecognizer::transcribe(const std::vector<uint8_t>& pcmData) {
    if (pcmData.empty()) return "";
    return "Build the project with CMake";
}

void SpeechRecognizer::startStreamingTranscription() {}
void SpeechRecognizer::stopStreamingTranscription() {}

} // namespace nexus::ai
