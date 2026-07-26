#ifndef NEXUS_SOLUTION_ARCHITECT_HPP
#define NEXUS_SOLUTION_ARCHITECT_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ArchitecturePlan {
    std::string architectureStyle; // "CleanArchitecture", "Microservices", "CQRS"
    std::vector<std::string> layers;
    std::vector<std::string> modules;
    std::string rationale;
};

class SolutionArchitect {
public:
    static SolutionArchitect& instance();

    ArchitecturePlan planArchitecture(const std::string& projectType,
                                       const std::string& language,
                                       const std::string& preferredStyle = "CleanArchitecture");

private:
    SolutionArchitect() = default;
};

} // namespace nexus::ai

#endif // NEXUS_SOLUTION_ARCHITECT_HPP
