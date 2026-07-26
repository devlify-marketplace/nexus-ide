#ifndef NEXUS_WIZARD_ENGINE_HPP
#define NEXUS_WIZARD_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct WizardSelection {
    std::string projectName;
    std::string language;
    std::string framework;
    std::string architecture;
    std::string database;
    std::vector<std::string> selectedFeatures; // "Auth", "Docker", "CI/CD"
    std::string deploymentTarget;              // "Docker", "Kubernetes", "AWS"
};

class WizardEngine {
public:
    static WizardEngine& instance();

    WizardSelection buildWizardSelection(const std::string& projectName,
                                          const std::string& language,
                                          const std::string& framework,
                                          const std::vector<std::string>& features);

private:
    WizardEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_WIZARD_ENGINE_HPP
