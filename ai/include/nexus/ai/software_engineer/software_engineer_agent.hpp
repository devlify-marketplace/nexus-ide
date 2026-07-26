#ifndef NEXUS_SOFTWARE_ENGINEER_AGENT_HPP
#define NEXUS_SOFTWARE_ENGINEER_AGENT_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct EngineeringPlan {
    std::string title;
    std::vector<std::string> milestones;
    std::vector<std::string> targetFiles;
    size_t estimatedTimeMinutes{0};
};

class SoftwareEngineerAgent {
public:
    static SoftwareEngineerAgent& instance();

    EngineeringPlan planFeature(const std::string& featureRequest);
    std::string executeSelfHealingFix(const std::string& buildErrorLog);

private:
    SoftwareEngineerAgent() = default;
};

} // namespace nexus::ai

#endif // NEXUS_SOFTWARE_ENGINEER_AGENT_HPP
