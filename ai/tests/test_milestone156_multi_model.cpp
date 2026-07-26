#include <iostream>
#include <cassert>
#include "nexus/ai/router/provider_registry.hpp"
#include "nexus/ai/models/model_manager.hpp"
#include "nexus/ai/models/model_downloader.hpp"
#include "nexus/ai/router/inference_router.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 156: Multi-Model AI Platform Test Suite ===" << std::endl;

    // 1. Provider Registry & Cloud APIs
    std::cout << "[1/4] Testing Provider Registry (Local & Cloud API Backends)..." << std::endl;
    auto providers = ProviderRegistry::instance().getAvailableProviders();
    assert(providers.size() >= 5);
    ProviderRegistry::instance().setApiKey("openai", "sk-proj-testkey");
    assert(ProviderRegistry::instance().getProvider("ollama") != nullptr);
    std::cout << " -> Multi-Provider Registry OK!" << std::endl;

    // 2. Installed Model Catalog & GPU Info
    std::cout << "[2/4] Testing Model Catalog & GPU Memory Offload Detection..." << std::endl;
    auto models = ModelManager::instance().getInstalledModels();
    assert(!models.empty());
    auto gpu = ModelManager::instance().getGPUMemoryInfo();
    assert(!gpu.deviceName.empty());
    std::cout << " -> Model Catalog & GPU VRAM Monitoring OK!" << std::endl;

    // 3. Background Model Downloader
    std::cout << "[3/4] Testing Background GGUF Model Downloader & Progress Tracking..." << std::endl;
    bool progressCalled = false;
    auto fut = ModelDownloader::instance().downloadModelAsync("llama-3-8b", "https://huggingface.co/model.gguf", "llama3.gguf", [&progressCalled](uint64_t d, uint64_t t) {
        (void)d;
        (void)t;
        progressCalled = true;
    });
    assert(fut.get());
    assert(progressCalled);
    std::cout << " -> Background Model Downloader OK!" << std::endl;

    // 4. Inference Router Hybrid Routing
    std::cout << "[4/4] Testing Task-Based Inference Router & Failover Engine..." << std::endl;
    InferenceRouter::instance().setExecutionMode(ExecutionMode::HYBRID_PREFER_LOCAL);
    std::string resp = InferenceRouter::instance().routeAndGenerate("Optimize memory allocation");
    assert(!resp.empty());
    std::cout << " -> Inference Router Hybrid Routing OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 156: MULTI-MODEL AI PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
