/**
 * @nexus/native — Platform Integration (C++20)
 *
 * Detects the host OS, CPU/GPU capabilities, and exposes
 * a unified interface for platform-specific integrations.
 */

#pragma once

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::platform {

enum class OperatingSystem { Windows, Linux, macOS, Android, Unknown };
enum class CpuArch          { x86_64, ARM64, x86, ARM, Unknown };

struct SimdCapabilities {
    bool sse42;
    bool avx2;
    bool avx512;
    bool neon;      // ARM
    bool amx;       // Intel AMX
};

struct HardwareCapabilities {
    OperatingSystem os;
    CpuArch         arch;
    int             cpuCores;
    int             cpuThreads;
    size_t          ramBytes;
    SimdCapabilities simd;
    bool            hasDiscreteGpu;
    bool            hasNPU;
    std::string     gpuName;
    size_t          vramBytes;
};

struct Notification {
    std::string title;
    std::string body;
    std::string iconPath;
    int         durationMs;  // 0 = persistent
};

class PlatformIntegration {
public:
    PlatformIntegration();
    ~PlatformIntegration();

    bool                    initialize();
    OperatingSystem         getOS()              const { return _os; }
    HardwareCapabilities    detectHardware();

    // Notifications (cross-platform)
    bool                    sendNotification(const Notification& notif);

    // File associations
    bool                    registerFileAssociation(const std::string& ext,
                                                    const std::string& appPath);

    // Credential store
    bool                    storeCredential(const std::string& key,
                                            const std::string& value);
    std::string             retrieveCredential(const std::string& key);

    // Deep OS integration flags
    bool                    supportsJumpLists()   const;  // Windows
    bool                    supportsDBus()         const;  // Linux
    bool                    supportsKeychain()     const;  // macOS

private:
    OperatingSystem         _os;
    HardwareCapabilities    _hw;
    bool                    _initialized = false;

    OperatingSystem         _detectOS();
};

} // namespace nexus::platform
