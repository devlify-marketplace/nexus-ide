#ifndef NEXUS_PROJECT_GENERATOR_HPP
#define NEXUS_PROJECT_GENERATOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct GeneratedProject {
    std::string name;
    std::string language;
    std::string framework;
    std::string architecture;
    std::vector<std::string> generatedFiles;
    bool requiresApproval{true};
};

class ProjectGenerator {
public:
    static ProjectGenerator& instance();

    GeneratedProject generateProject(const std::string& projectName,
                                      const std::string& language,
                                      const std::string& framework,
                                      const std::string& architecture = "CleanArchitecture");

private:
    ProjectGenerator() = default;
};

} // namespace nexus::ai

#endif // NEXUS_PROJECT_GENERATOR_HPP
