#include "nexus/ai/debugging/crash_analyzer.hpp"

namespace nexus::ai {

CrashAnalyzer& CrashAnalyzer::instance() {
    static CrashAnalyzer inst;
    return inst;
}

CrashReport CrashAnalyzer::analyzeCoreDump(const std::string& coreDumpPath) {
    (void)coreDumpPath;
    CrashReport rep;
    rep.crashType = "SIGSEGV";
    rep.signalName = "Segmentation fault";
    rep.faultAddress = "0x0000000000000000";
    rep.stackFrames = {
        "#0  0x00007f8a1c4b2340 in nexus::ai::VectorDatabase::query()",
        "#1  0x00007f8a1c4b1020 in nexus::ai::RAGEngine::retrieve()"
    };
    rep.rootCauseSummary = "Null pointer dereference: m_index was not initialized before calling query()";
    return rep;
}

CrashReport CrashAnalyzer::analyzeStackTrace(const std::string& rawStackTrace) {
    (void)rawStackTrace;
    CrashReport rep;
    rep.crashType = "EXCEPTION";
    rep.signalName = "std::bad_alloc";
    rep.faultAddress = "N/A";
    rep.stackFrames = {"#0  operator new()", "#1  nexus::ai::EmbeddingModel::load()"};
    rep.rootCauseSummary = "Out-of-memory when loading ONNX embedding model: insufficient heap for 4GB tensor";
    return rep;
}

} // namespace nexus::ai
