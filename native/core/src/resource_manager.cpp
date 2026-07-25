#include "nexus/resource_manager.hpp"

namespace nexus::core {

ResourceManager& ResourceManager::instance() {
    static ResourceManager inst;
    return inst;
}

void ResourceManager::registerResource(const std::string& name, const std::vector<char>& data) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_resources[name] = data;
}

std::vector<char> ResourceManager::getResource(const std::string& name) const {
    std::lock_guard<std::mutex> lock(m_mutex);
    auto it = m_resources.find(name);
    if (it != m_resources.end()) {
        return it->second;
    }
    return {};
}

} // namespace nexus::core
