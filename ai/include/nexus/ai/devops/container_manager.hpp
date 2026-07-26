#ifndef NEXUS_CONTAINER_MANAGER_HPP
#define NEXUS_CONTAINER_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct ContainerImageSpec {
    std::string imageName;
    std::string tag;
    std::string baseOS;
    size_t estimatedSizeBytes{0};
};

class ContainerManager {
public:
    static ContainerManager& instance();

    std::string generateDockerfile(const std::string& projectType = "C++20");
    ContainerImageSpec inspectImage(const std::string& imageName);

private:
    ContainerManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_CONTAINER_MANAGER_HPP
