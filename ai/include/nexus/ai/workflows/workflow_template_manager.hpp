#ifndef NEXUS_WORKFLOW_TEMPLATE_MANAGER_HPP
#define NEXUS_WORKFLOW_TEMPLATE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct WorkflowTemplate {
    std::string name;
    std::string language; // "C++", "Python", "Go"
    std::vector<std::string> stepNames;
    std::string description;
};

class WorkflowTemplateManager {
public:
    static WorkflowTemplateManager& instance();

    std::vector<WorkflowTemplate> listTemplates();
    WorkflowTemplate getTemplate(const std::string& name);

private:
    WorkflowTemplateManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_WORKFLOW_TEMPLATE_MANAGER_HPP
