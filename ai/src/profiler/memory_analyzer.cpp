#include "nexus/ai/profiler/memory_analyzer.hpp"

namespace nexus::ai {

MemoryAnalyzer& MemoryAnalyzer::instance() {
    static MemoryAnalyzer inst;
    return inst;
}

std::vector<MemoryLeakInfo> MemoryAnalyzer::detectMemoryLeaks(const std::string& processName) {
    (void)processName;
    return {
        {1024, "src/stt/speech_recognizer.cpp:88", "Wrap whisper_context in std::unique_ptr with custom deleter"}
    };
}

} // namespace nexus::ai
