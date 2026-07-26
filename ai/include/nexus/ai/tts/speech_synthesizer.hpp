#ifndef NEXUS_SPEECH_SYNTHESIZER_HPP
#define NEXUS_SPEECH_SYNTHESIZER_HPP

#include <string>
#include <vector>
#include <cstdint>

namespace nexus::ai {

class SpeechSynthesizer {
public:
    static SpeechSynthesizer& instance();

    bool initialize(const std::string& voiceModelPath);
    std::vector<uint8_t> synthesize(const std::string& text);

private:
    SpeechSynthesizer() = default;
    bool m_initialized{false};
};

} // namespace nexus::ai

#endif // NEXUS_SPEECH_SYNTHESIZER_HPP
