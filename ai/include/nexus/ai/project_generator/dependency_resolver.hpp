#ifndef NEXUS_DEPENDENCY_RESOLVER_HPP
#define NEXUS_DEPENDENCY_RESOLVER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ResolvedDependency {
    std::string name;
    std::string version;
    std::string packageManager; // "cmake", "cargo", "npm", "pip"
    bool isCompatible{true};
};

class DependencyResolver {
public:
    static DependencyResolver& instance();

    std::vector<ResolvedDependency> resolveDependencies(const std::string& language,
                                                          const std::string& framework);

private:
    DependencyResolver() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DEPENDENCY_RESOLVER_HPP
