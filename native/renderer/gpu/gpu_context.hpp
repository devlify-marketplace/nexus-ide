/**
 * @nexus/native — GPU Context (C++20)
 *
 * Manages GPU device selection, command queue creation,
 * and graphics/compute resource allocation.
 */

#pragma once

#include <string>
#include <vector>
#include <cstdint>

namespace nexus::renderer {

enum class GpuVendor { NVIDIA, AMD, Intel, Apple, Unknown };

struct GpuInfo {
    std::string name;
    GpuVendor   vendor;
    size_t      vramBytes;
    bool        supportsVulkan;
    bool        supportsDirectX12;
    bool        supportsMetal;
    bool        supportsCUDA;
    bool        supportsROCm;
};

struct CommandQueue {
    int    id;
    std::string type;  // "graphics" | "compute" | "transfer"
    bool   active;
};

class GpuContext {
public:
    GpuContext();
    ~GpuContext();

    bool                     initialize();
    void                     shutdown();

    std::vector<GpuInfo>     enumerateDevices();
    bool                     selectDevice(int index);
    GpuInfo                  getActiveDevice() const { return _activeDevice; }

    CommandQueue             createQueue(const std::string& type);
    void                     destroyQueue(int queueId);

    // Memory
    void*                    allocateGpuBuffer(size_t bytes);
    void                     freeGpuBuffer(void* ptr);
    size_t                   getAvailableVram() const;

private:
    bool      _initialized  = false;
    GpuInfo   _activeDevice = {};
    int       _nextQueueId  = 0;
    std::vector<CommandQueue> _queues;
};

} // namespace nexus::renderer
