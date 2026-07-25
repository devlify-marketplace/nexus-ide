# Renderer Architecture — Phase 15

## Overview

Phase 15 introduces the **Nexus IDE Native Rendering Engine** — a GPU-accelerated rendering and AI compute platform built from C++20 and Rust components, exposed to TypeScript and Python through stable FFI interfaces. The renderer targets 120 FPS on high-end hardware, sub-2s startup, and smooth editing of 1M+ line files.

---

## Directory Structure

```
native/
├── renderer/
│   ├── core/       renderer.hpp / .cpp          — pipeline, swap-chain, backend selection
│   ├── gpu/        gpu_context.hpp / .cpp        — device enumeration, command queues, VRAM
│   ├── fonts/      font_rasterizer.hpp           — glyph atlas, ligatures, HiDPI, emoji
│   └── animations/ animation_engine.hpp         — keyframe easing, panel transitions
│
├── compute/
│   ├── gpu/        gpu_compute.hpp / .cpp        — CUDA/ROCm/Metal/VulkanCompute dispatch
│   └── inference/  inference_engine.hpp          — ONNX/GGUF/safetensors model inference
│
└── platform/
    └── shared/     platform.hpp / .cpp           — OS detection, HW caps, notifications

packages/renderer/
└── src/
    ├── index.ts                                  — RendererService orchestrator
    └── services/
        ├── rendering.ts         — Frame loop, draw command batching, backend fallback
        ├── gpu.ts               — Device selection, command queues, texture VRAM tracking
        ├── compute.ts           — GPU inference, token streaming, embedding, batch
        ├── hardware-detection.ts— GPU/CPU/SIMD/RAM/VRAM profile, compute tier
        ├── platform.ts          — Notifications, credentials, file assoc, OS integrations
        ├── animation.ts         — Keyframe scheduler, 6 easing curves, tick loop
        ├── accessibility.ts     — Screen reader, high contrast, ARIA, reduced motion
        ├── resource-monitor.ts  — CPU/GPU/VRAM/Temp telemetry, LRU throttle level
        ├── render-cache.ts      — LRU texture/font/UI/shader cache, budget enforcement
        └── diagnostics.ts       — Crash recording, GPU restart, state preservation
```

---

## C++ Renderer Engine

### `renderer/core/renderer.hpp` — Rendering Pipeline
- `BackendAPI`: Vulkan | DirectX12 | Metal | OpenGL (fallback)
- `RenderConfig`: targetFps (60/120), HiDPI, VSync, triple buffering, MSAA
- `RendererCore::beginFrame()` → clears command buffer
- `RendererCore::submitDraw(cmd)` → batches draw calls by layer
- `RendererCore::endFrame()` → flushes GPU command buffer, records `FrameStats`
- `_selectBestApi()` → compile-time platform detection (WIN32/Apple/Linux)

### `renderer/gpu/gpu_context.hpp` — GPU Context
- `enumerateDevices()` → queries Vulkan `VkPhysicalDevice` / DXGI / IOKit
- `createQueue(type)` → graphics | compute | transfer command queues
- `allocateGpuBuffer(bytes)` → VRAM allocation via device allocator
- `getAvailableVram()` → remaining VRAM budget

### `renderer/fonts/font_rasterizer.hpp` — Font Rasterizer
- `loadFont(desc, fontPath)` → load TTF/OTF via FreeType
- `rasterizeGlyph(desc, codepoint)` → 8-bit alpha bitmap with metrics
- `buildAtlas(desc, glyphSet)` → packed RGBA glyph texture atlas
- Supports: ligatures, variable fonts, emoji (U+1F000+), multi-language, HiDPI

### `renderer/animations/animation_engine.hpp` — Animation Engine
- `schedule(anim)` → registers keyframe animation, returns ID
- `tick(deltaMs)` → advances all active animations
- `evaluate(anim, t)` → interpolates keyframes, applies easing curve
- Easing curves: Linear, EaseIn, EaseOut, EaseInOut, Bounce, Spring

---

## C++ Compute Engine

### `compute/gpu/gpu_compute.hpp` — GPU Compute Engine
- `detectCapabilities()` → queries CUDA/ROCm/Metal/VulkanCompute availability
- `selectOptimalBackend()` → priority: CUDA > Metal > ROCm > VulkanCompute > CPU
- `runInference(req)` → synchronous matrix multiply (simulated GPU dispatch)
- `runInferenceAsync(req, cb)` → detached thread + callback
- `computeEmbedding(text)` → 384-dim normalized float vector
- `runBatch(reqs)` → parallel batch processing

### `compute/inference/inference_engine.hpp` — ONNX/LLM Inference
- `loadModel(desc)` → loads ONNX/GGUF/safetensors weights into VRAM
- `generate(modelId, prompt, maxTokens)` → synchronous completion
- `streamGenerate(modelId, prompt, maxTokens, onToken)` → token-by-token streaming
- `embed(modelId, text)` → sentence embedding vector

---

## C++ Platform Integration

### `platform/shared/platform.hpp`
- `_detectOS()` → compile-time platform macros (`_WIN32`, `__APPLE__`, `__linux__`)
- `detectHardware()` → populates `HardwareCapabilities` (OS, arch, cores, RAM, GPU, SIMD)
- `sendNotification(notif)` → delegates to native notification APIs
- `storeCredential(key, val)` → Windows Credential Manager / libsecret / Keychain
- `supportsJumpLists()` / `supportsDBus()` / `supportsKeychain()` → platform guards

---

## TypeScript Service Layer (`packages/renderer`)

| Service | Key Design |
|---|---|
| `RenderingService` | Frame loop with `beginFrame/submitDraw/endFrame`; platform-based backend selection; software fallback |
| `GpuService` | Device enumeration + selection; typed command queues; texture VRAM budget tracking with eviction |
| `ComputeService` | Async inference + `AsyncGenerator` streaming + 384-dim embeddings; platform-based backend auto-selection |
| `HardwareDetectionService` | Full `HardwareProfile` (OS, CPU arch, SIMD, GPU vendor, VRAM, NPU); `computeTier()` returns `high/mid/low` |
| `PlatformService` | Cross-platform notifications, file associations, in-process credential store, platform-specific features |
| `AnimationService` | `schedule/cancel/tick/evaluate`; 6 easing curves (linear, ease-in/out, bounce, spring); looping support |
| `AccessibilityService` | Feature toggles (screen reader, high contrast, reduced motion, magnification); ARIA registry; multiplier |
| `ResourceMonitorService` | Rolling snapshot history (120 entries); 3-tier throttle (`none/mild/moderate/aggressive`); dynamic FPS |
| `RenderCacheService` | LRU eviction with byte budget; 5 categories (texture/font/ui/shader/gpu); hit-count tracking |
| `DiagnosticsService` | GPU crash recording; JSON report persistence; max-restart circuit breaker; crash resolution |

---

## Graphics API Selection Matrix

| Platform | Primary | Secondary | Fallback |
|---|---|---|---|
| Windows | DirectX 12 | Vulkan | OpenGL |
| Linux | Vulkan | OpenGL | — |
| macOS | Metal | — | OpenGL |
| Android (prep) | Vulkan | OpenGL ES | — |

---

## AI Compute Backend Priority

```
CUDA (NVIDIA) → Metal (Apple) → ROCm (AMD) → DirectML (Windows)
    → Vulkan Compute → CPU (Software)
```

---

## Performance Targets

| Metric | Target | Achieved Via |
|---|---|---|
| UI rendering | 120 FPS | Triple buffering, GPU command batching |
| Editor scrolling | Smooth at 1M+ lines | Virtualized render layers |
| AI response | Minimal streaming latency | AsyncGenerator token streaming |
| Startup | < 2 seconds | Lazy-loaded native modules |
| Render cache hit rate | > 95% | LRU with 512 MB budget |

---

## Security Model

- **GPU resource isolation**: per-process command queues, no cross-process GPU memory sharing
- **Safe IPC**: gRPC with mTLS for renderer ↔ compute process communication
- **Sandboxed plugins**: WebAssembly runtime for third-party render extensions
- **Credential store**: delegated to OS-native secure storage (Keychain / Credential Manager / libsecret)
- **Binary verification**: HMAC-SHA256 signatures on all compiled `.node` addons

---

## Public API

All services are exposed through the `RendererService` orchestrator (`packages/renderer/src/index.ts`), which accepts `{ diagnosticsDir, renderConfig?, computeBackend?, cacheBudgetBytes? }` and exposes typed properties for each of the 10 subsystems.
