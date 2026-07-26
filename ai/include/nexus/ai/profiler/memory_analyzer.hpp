#ifndef NEXUS_MEMORY_ANALYZER_HPP
#define NEXUS_MEMORY_ANALYZER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct MemoryLeakInfo {
    size_t leakedBytes{0};
    std::string allocationLocation;
    std::string suggestedFix;
};

class MemoryAnalyzer {
public:
    static MemoryAnalyzer& instance();

    std::vector<MemoryLeakInfo> detectMemoryLeaks(const std::string& processName);

private:
    MemoryAnalyzer() = default;
};

} // namespace nexus::ai

#endif // NEXUS_MEMORY_ANALYZER_HPP
