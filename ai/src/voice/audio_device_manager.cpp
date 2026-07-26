#include "nexus/ai/voice/audio_device_manager.hpp"

namespace nexus::ai {

AudioDeviceManager& AudioDeviceManager::instance() {
    static AudioDeviceManager inst;
    return inst;
}

std::vector<AudioDevice> AudioDeviceManager::getAvailableInputDevices() {
    return {
        {"DEV_IN_1", "Default Microphone (Internal)", true, true},
        {"DEV_IN_2", "USB Studio Mic", true, false}
    };
}

std::vector<AudioDevice> AudioDeviceManager::getAvailableOutputDevices() {
    return {
        {"DEV_OUT_1", "Default Speaker (Internal)", false, true},
        {"DEV_OUT_2", "Bluetooth Headphones", false, false}
    };
}

bool AudioDeviceManager::selectDevice(const std::string& deviceId) {
    (void)deviceId;
    return true;
}

} // namespace nexus::ai
