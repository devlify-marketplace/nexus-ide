#include <iostream>
#include <cassert>
#include <thread>
#include <chrono>
#include "nexus/ai/ai_platform.hpp"
#include "nexus/ai/providers/ollama_provider.hpp"
#include "nexus/ai/providers/llama_cpp_provider.hpp"
#include "nexus/ai/providers/onnx_provider.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 151: Production AI Runtime Test Suite ===" << std::endl;

    // 1. Initialize AIRuntimeManager
    std::cout << "[1/5] Testing AIRuntimeManager Initialization..." << std::endl;
    assert(AIRuntimeManager::instance().initialize());
    assert(AIRuntimeManager::instance().health());
    std::cout << " -> AIRuntimeManager Initialized OK!" << std::endl;

    // 2. Test OllamaProvider
    std::cout << "[2/5] Testing OllamaProvider (Load Model & Generation)..." << std::endl;
    ModelConfig ollamaCfg;
    ollamaCfg.modelPath = "codellama:7b";
    ollamaCfg.temperature = 0.7f;
    assert(AIRuntimeManager::instance().loadModel(ollamaCfg));
    std::string res1 = AIRuntimeManager::instance().generateCompletion("Refactor function");
    assert(!res1.empty());
    assert(res1.find("Ollama") != std::string::npos);
    std::cout << " -> OllamaProvider Generation OK!" << std::endl;

    // 3. Test LlamaCppProvider
    std::cout << "[3/5] Testing LlamaCppProvider (Native GGUF)..." << std::endl;
    assert(AIRuntimeManager::instance().setProvider(std::make_unique<LlamaCppProvider>()));
    ModelConfig ggufCfg;
    ggufCfg.modelPath = "llama-3-8b-instruct.Q4_K_M.gguf";
    assert(AIRuntimeManager::instance().loadModel(ggufCfg));
    std::string res2 = AIRuntimeManager::instance().generateCompletion("Write C++ struct");
    assert(!res2.empty());
    assert(res2.find("Llama.cpp") != std::string::npos);
    std::cout << " -> LlamaCppProvider GGUF OK!" << std::endl;

    // 4. Test ONNXProvider
    std::cout << "[4/5] Testing ONNXProvider (Tensor Execution)..." << std::endl;
    assert(AIRuntimeManager::instance().setProvider(std::make_unique<ONNXProvider>()));
    ModelConfig onnxCfg;
    onnxCfg.modelPath = "code-embeddings.onnx";
    assert(AIRuntimeManager::instance().loadModel(onnxCfg));
    std::string res3 = AIRuntimeManager::instance().generateCompletion("Calculate embedding");
    assert(!res3.empty());
    assert(res3.find("ONNX") != std::string::npos);
    std::cout << " -> ONNXProvider Session OK!" << std::endl;

    // 5. Test Streaming & Cancellation Callback
    std::cout << "[5/5] Testing Async Streaming Callbacks..." << std::endl;
    bool streamed = false;
    AIRuntimeManager::instance().generateStreamingCompletion("Stream test",
        [&streamed](const std::string& token) { (void)token; streamed = true; },
        [](const std::string& full) { (void)full; },
        [](const std::string& err) { (void)err; }
    );
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    assert(streamed);
    std::cout << " -> Async Streaming Callbacks OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 151: PRODUCTION AI RUNTIME TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
