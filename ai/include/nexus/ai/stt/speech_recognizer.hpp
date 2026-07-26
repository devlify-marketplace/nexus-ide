#ifndef NEXUS_SPEECH_RECOGNIZER_HPP
#define NEXUS_SPEECH_RECOGNIZER_HPP

#include <string>
#include <vector>
#include <memory>
#include <cstdint>

namespace nexus::ai {

class SpeechRecognizer {
public:
    static SpeechRecognizer& instance();

    bool initialize(const std::string& modelPath);
    std::string transcribe(const std::vector<uint8_t>& pcmData);
    void startStreamingTranscription();
    void stopStreamingTranscription();

private:
    SpeechRecognizer() = default;
    bool m_initialized{false};
};

} // namespace nexus::ai

#endif // NEXUS_SPEECH_RECOGNIZER_HPP
