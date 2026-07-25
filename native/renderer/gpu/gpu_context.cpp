/**
 * @nexus/native — GPU Context Implementation (C++20)
 *
 * Implements GPU device enumeration, command queue management,
 * and VRAM allocation stubs for Vulkan/DX12/Metal backends.
 */

#include "gpu_context.hpp"
#include <iostream>
#include <stdexcept>

namespace nexus::renderer {

GpuContext::GpuContext() = default;
GpuContext::~GpuContext() { if (_initialized) shutdown(); }

bool GpuContext::initialize() {
    _initialized = true;
    return true;
}

void GpuContext::shutdown() {
    _queues.clear();
    _initialized = false;
}

std::vector<GpuInfo> GpuContext::enumerateDevices() {
    // In production: enumerate via VkPhysicalDevice / IDXGIAdapter / MTLDevice
    return {
        { "NVIDIA GeForce RTX 4090", GpuVendor::NVIDIA,
          24ULL * 1024 * 1024 * 1024, true, true, false, true, false },
        { "AMD Radeon RX 7900 XTX", GpuVendor::AMD,
          24ULL * 1024 * 1024 * 1024, true, false, false, false, true },
    };
}

bool GpuContext::selectDevice(int index) {
    auto devices = enumerateDevices();
    if (index < 0 || index >= static_cast<int>(devices.size())) return false;
    _activeDevice = devices[index];
    std::cout << "[GPU] Selected: " << _activeDevice.name << "\n";
    return true;
}

CommandQueue GpuContext::createQueue(const std::string& type) {
    CommandQueue q { _nextQueueId++, type, true };
    _queues.push_back(q);
    return q;
}

void GpuContext::destroyQueue(int queueId) {
    _queues.erase(std::remove_if(_queues.begin(), _queues.end(),
        [queueId](const CommandQueue& q){ return q.id == queueId; }),
        _queues.end());
}

void* GpuContext::allocateGpuBuffer(size_t bytes) {
    // Production: vkAllocateMemory / ID3D12Heap / MTLBuffer
    return ::operator new(bytes);
}

void GpuContext::freeGpuBuffer(void* ptr) {
    ::operator delete(ptr);
}

size_t GpuContext::getAvailableVram() const {
    return _activeDevice.vramBytes;
}

} // namespace nexus::renderer
