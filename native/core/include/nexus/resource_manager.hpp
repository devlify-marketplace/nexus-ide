#ifndef NEXUS_RESOURCE_MANAGER_HPP
#define NEXUS_RESOURCE_MANAGER_HPP

#include <string>
#include <vector>
#include <unordered_map>
#include <mutex>

namespace nexus::core {

class ResourceManager {
public:
    static ResourceManager& instance();

    void registerResource(const std::string& name, const std::vector<char>& data);
    std::vector<char> getResource(const std::string& name) const;

private:
    ResourceManager() = default;
    mutable std::mutex m_mutex;
    std::unordered_map<std::string, std::vector<char>> m_resources;
};

} // namespace nexus::core

#endif // NEXUS_RESOURCE_MANAGER_HPP
