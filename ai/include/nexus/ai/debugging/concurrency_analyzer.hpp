#ifndef NEXUS_CONCURRENCY_ANALYZER_HPP
#define NEXUS_CONCURRENCY_ANALYZER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ConcurrencyIssue {
    std::string issueType; // "DEADLOCK", "RACE_CONDITION", "LOCK_CONTENTION"
    std::string description;
    std::vector<std::string> involvedThreads;
    std::string remediation;
};

class ConcurrencyAnalyzer {
public:
    static ConcurrencyAnalyzer& instance();

    std::vector<ConcurrencyIssue> analyzeThreadSafety(const std::string& workspacePath);

private:
    ConcurrencyAnalyzer() = default;
};

} // namespace nexus::ai

#endif // NEXUS_CONCURRENCY_ANALYZER_HPP
