#include "nexus/ai/project_generator/project_generator.hpp"

namespace nexus::ai {

ProjectGenerator& ProjectGenerator::instance() {
    static ProjectGenerator inst;
    return inst;
}

GeneratedProject ProjectGenerator::generateProject(const std::string& projectName,
                                                     const std::string& language,
                                                     const std::string& framework,
                                                     const std::string& architecture) {
    GeneratedProject proj;
    proj.name = projectName;
    proj.language = language;
    proj.framework = framework;
    proj.architecture = architecture;
    proj.requiresApproval = true;

    // Generate canonical project file structure
    proj.generatedFiles = {
        "CMakeLists.txt",
        "README.md",
        ".gitignore",
        "src/main.cpp",
        "src/application.cpp",
        "src/application.hpp",
        "include/" + projectName + "/core.hpp",
        "tests/test_core.cpp",
        "docs/ARCHITECTURE.md",
        ".github/workflows/ci.yml",
        "docker/Dockerfile",
        "docker/docker-compose.yml"
    };

    if (language == "Python") {
        proj.generatedFiles = {
            "pyproject.toml", "README.md", ".gitignore",
            "src/__init__.py", "src/main.py", "src/app.py",
            "tests/__init__.py", "tests/test_app.py",
            "docs/README.md", ".github/workflows/ci.yml",
            "Dockerfile"
        };
    } else if (language == "Go") {
        proj.generatedFiles = {
            "go.mod", "go.sum", "main.go",
            "internal/app.go", "internal/handler.go",
            "tests/app_test.go", "Dockerfile", "Makefile"
        };
    }

    return proj;
}

} // namespace nexus::ai
