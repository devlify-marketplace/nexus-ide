#ifndef NEXUS_ARCHITECTURE_ANALYZER_HPP
#define NEXUS_ARCHITECTURE_ANALYZER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ArchitectureSmell {
    std::string smellType; // "GOD_OBJECT", "CIRCULAR_DEPENDENCY", "HIGH_COUPLING"
    std::string location;
    std::string description;
    std::string recommendation;
};

class ArchitectureAnalyzer {
public:
    static ArchitectureAnalyzer& instance();

    std::vector<ArchitectureSmell> analyzeWorkspace(const std::string& workspacePath);

private:
    ArchitectureAnalyzer() = default;
};

} // namespace nexus::ai

#endif // NEXUS_ARCHITECTURE_ANALYZER_HPP
