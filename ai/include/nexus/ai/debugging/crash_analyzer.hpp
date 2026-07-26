#ifndef NEXUS_CRASH_ANALYZER_HPP
#define NEXUS_CRASH_ANALYZER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct CrashReport {
    std::string crashType;     // "SIGSEGV", "SIGABRT", "EXCEPTION"
    std::string signalName;
    std::string faultAddress;
    std::vector<std::string> stackFrames;
    std::string rootCauseSummary;
};

class CrashAnalyzer {
public:
    static CrashAnalyzer& instance();

    CrashReport analyzeCoreDump(const std::string& coreDumpPath);
    CrashReport analyzeStackTrace(const std::string& rawStackTrace);

private:
    CrashAnalyzer() = default;
};

} // namespace nexus::ai

#endif // NEXUS_CRASH_ANALYZER_HPP
