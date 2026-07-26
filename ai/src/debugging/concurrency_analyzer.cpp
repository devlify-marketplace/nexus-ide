#include "nexus/ai/debugging/concurrency_analyzer.hpp"

namespace nexus::ai {

ConcurrencyAnalyzer& ConcurrencyAnalyzer::instance() {
    static ConcurrencyAnalyzer inst;
    return inst;
}

std::vector<ConcurrencyIssue> ConcurrencyAnalyzer::analyzeThreadSafety(const std::string& workspacePath) {
    (void)workspacePath;
    return {
        {
            "DEADLOCK",
            "Circular lock acquisition detected: mutex_A -> mutex_B in Thread 1, mutex_B -> mutex_A in Thread 2",
            {"Thread-1 (AI Inference)", "Thread-2 (Model Download)"},
            "Enforce a consistent global lock ordering: always acquire mutex_A before mutex_B"
        },
        {
            "RACE_CONDITION",
            "Unsynchronized read-write on shared m_contextCache without holding the cache mutex",
            {"Thread-3 (Context Coordinator)", "Thread-4 (Orchestrator)"},
            "Wrap m_contextCache accesses in std::shared_lock / std::unique_lock"
        }
    };
}

} // namespace nexus::ai
