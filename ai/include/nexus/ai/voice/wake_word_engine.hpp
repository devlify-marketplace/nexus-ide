#ifndef NEXUS_WAKE_WORD_ENGINE_HPP
#define NEXUS_WAKE_WORD_ENGINE_HPP

#include <string>
#include <vector>
#include <functional>
#include <cstdint>

namespace nexus::ai {

using WakeWordCallback = std::function<void(const std::string& detectedWord)>;

class WakeWordEngine {
public:
    static WakeWordEngine& instance();

    bool initialize(const std::string& hotword = "Hey Nexus");
    void setSensitivity(float sensitivity);
    bool processAudioChunk(const std::vector<uint8_t>& pcmChunk);
    void setWakeWordCallback(WakeWordCallback callback);

private:
    WakeWordEngine() = default;
    std::string m_hotword{"Hey Nexus"};
    float m_sensitivity{0.8f};
    WakeWordCallback m_callback;
};

} // namespace nexus::ai

#endif // NEXUS_WAKE_WORD_ENGINE_HPP
