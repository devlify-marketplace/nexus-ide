#include "nexus/ai/voice/wake_word_engine.hpp"

namespace nexus::ai {

WakeWordEngine& WakeWordEngine::instance() {
    static WakeWordEngine inst;
    return inst;
}

bool WakeWordEngine::initialize(const std::string& hotword) {
    m_hotword = hotword;
    return true;
}

void WakeWordEngine::setSensitivity(float sensitivity) {
    m_sensitivity = sensitivity;
}

bool WakeWordEngine::processAudioChunk(const std::vector<uint8_t>& pcmChunk) {
    if (pcmChunk.size() > 100) {
        if (m_callback) m_callback(m_hotword);
        return true;
    }
    return false;
}

void WakeWordEngine::setWakeWordCallback(WakeWordCallback callback) {
    m_callback = callback;
}

} // namespace nexus::ai
