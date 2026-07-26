#include "nexus/ai/project_generator/wizard_engine.hpp"

namespace nexus::ai {

WizardEngine& WizardEngine::instance() {
    static WizardEngine inst;
    return inst;
}

WizardSelection WizardEngine::buildWizardSelection(const std::string& projectName,
                                                     const std::string& language,
                                                     const std::string& framework,
                                                     const std::vector<std::string>& features) {
    WizardSelection sel;
    sel.projectName = projectName;
    sel.language = language;
    sel.framework = framework;
    sel.selectedFeatures = features;

    // Auto-select sensible defaults based on language
    if (language == "C++") {
        sel.architecture = "CleanArchitecture";
        sel.database = "SQLite";
        sel.deploymentTarget = "Docker";
    } else if (language == "Python") {
        sel.architecture = "Layered";
        sel.database = "PostgreSQL";
        sel.deploymentTarget = "Kubernetes";
    } else if (language == "Go") {
        sel.architecture = "Hexagonal";
        sel.database = "PostgreSQL";
        sel.deploymentTarget = "Docker";
    } else {
        sel.architecture = "CleanArchitecture";
        sel.database = "SQLite";
        sel.deploymentTarget = "Docker";
    }

    return sel;
}

} // namespace nexus::ai
