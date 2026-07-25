#ifndef NEXUS_TESTING_PLATFORM_HPP
#define NEXUS_TESTING_PLATFORM_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::testing {

struct TestReport {
    std::size_t totalPassed;
    std::size_t totalFailed;
    double codeCoveragePercent;
};

class UnifiedTestRunner {
public:
    static UnifiedTestRunner& instance();
    TestReport runTestSuite(const std::string& suiteName);
};

class CrashReporter {
public:
    static CrashReporter& instance();
    std::string captureMinidump(const std::string& crashReason);
    [[nodiscard]] std::size_t getQueuedCrashCount() const { return m_crashQueue.size(); }
private:
    CrashReporter() = default;
    std::vector<std::string> m_crashQueue;
};

class PackagingGenerator {
public:
    bool generatePackage(const std::string& targetFormat, const std::string& outputDir);
};

class ReleaseManager {
public:
    std::string createReleaseCandidate(const std::string& versionTag);
    std::string generateReleaseNotes(const std::string& versionTag);
};

} // namespace nexus::testing

#endif // NEXUS_TESTING_PLATFORM_HPP
