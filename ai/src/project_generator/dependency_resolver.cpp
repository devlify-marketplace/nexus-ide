#include "nexus/ai/project_generator/dependency_resolver.hpp"

namespace nexus::ai {

DependencyResolver& DependencyResolver::instance() {
    static DependencyResolver inst;
    return inst;
}

std::vector<ResolvedDependency> DependencyResolver::resolveDependencies(const std::string& language,
                                                                          const std::string& framework) {
    (void)framework;
    if (language == "C++") {
        return {
            {"GTest",    "1.14.0",  "cmake", true},
            {"spdlog",   "1.13.0",  "cmake", true},
            {"nlohmann-json", "3.11.3", "cmake", true}
        };
    } else if (language == "Python") {
        return {
            {"fastapi",  "0.111.0", "pip",   true},
            {"pytest",   "8.2.0",   "pip",   true},
            {"pydantic", "2.7.0",   "pip",   true}
        };
    } else if (language == "Go") {
        return {
            {"gin",       "1.10.0", "go mod", true},
            {"testify",   "1.9.0",  "go mod", true},
            {"zap",       "1.27.0", "go mod", true}
        };
    }
    return {{"stdlib", "latest", "native", true}};
}

} // namespace nexus::ai
