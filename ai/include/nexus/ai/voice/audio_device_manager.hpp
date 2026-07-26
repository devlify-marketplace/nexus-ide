#ifndef NEXUS_AUDIO_DEVICE_MANAGER_HPP
#define NEXUS_AUDIO_DEVICE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct AudioDevice {
    std::string id;
    std::string name;
    bool isInput{true};
    bool isDefault{false};
};

class AudioDeviceManager {
public:
    static AudioDeviceManager& instance();

    std::vector<AudioDevice> getAvailableInputDevices();
    std::vector<AudioDevice> getAvailableOutputDevices();
    bool selectDevice(const std::string& deviceId);

private:
    AudioDeviceManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_AUDIO_DEVICE_MANAGER_HPP
