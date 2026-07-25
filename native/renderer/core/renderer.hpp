/**
 * @nexus/native — Renderer Core (C++20)
 *
 * Defines the central rendering pipeline, swap-chain management,
 * draw call batching, and software fallback selection.
 */

#pragma once

#include <string>
#include <vector>
#include <cstdint>
#include <functional>

namespace nexus::renderer {

enum class BackendAPI {
    Vulkan,
    DirectX12,
    Metal,
    OpenGL,  // Software fallback
};

struct RenderConfig {
    BackendAPI preferredApi;
    int         targetFps;       // 60 or 120
    bool        enableHiDPI;
    bool        enableVSync;
    bool        tripleBuffering;
    int         msaaSamples;     // 1, 2, 4, 8
};

struct FrameStats {
    double frameTimeMs;
    double gpuTimeMs;
    int    fps;
    int    drawCalls;
    size_t gpuMemoryUsedBytes;
};

struct DrawCommand {
    std::string  layer;          // "editor" | "sidebar" | "terminal" | "ai_panel"
    float        x, y, w, h;
    uint32_t     color;          // RGBA32
    std::string  textureId;
};

class RendererCore {
public:
    explicit RendererCore(const RenderConfig& config);
    ~RendererCore();

    // Lifecycle
    bool        initialize();
    void        shutdown();
    bool        isInitialized() const { return _initialized; }

    // Frame loop
    void        beginFrame();
    void        submitDraw(const DrawCommand& cmd);
    void        endFrame();

    FrameStats  getLastFrameStats() const { return _lastStats; }
    BackendAPI  activeBackend()     const { return _activeApi; }

private:
    RenderConfig _config;
    BackendAPI   _activeApi;
    bool         _initialized = false;
    FrameStats   _lastStats   = {};
    std::vector<DrawCommand> _commandBuffer;

    BackendAPI   _selectBestApi();
    void         _flushCommandBuffer();
};

} // namespace nexus::renderer
