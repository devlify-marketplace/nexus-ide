#ifndef NEXUS_DIGITAL_TWIN_MANAGER_HPP
#define NEXUS_DIGITAL_TWIN_MANAGER_HPP

#include <string>

namespace nexus::ai {

class DigitalTwinManager {
public:
    static DigitalTwinManager& instance();

    bool initializeTwin(const std::string& workspacePath);
    bool syncKnowledgeGraph();

private:
    DigitalTwinManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DIGITAL_TWIN_MANAGER_HPP
