#ifndef NEXUS_BUILD_CACHE_HPP
#define NEXUS_BUILD_CACHE_HPP

#include <string>
#include <unordered_map>
#include <mutex>

namespace nexus::core {

class BuildCache {
public:
    static BuildCache& instance();

    void putCache(const std::string& key, const std::string& artifactPath);
    std::string getCache(const std::string& key) const;
    bool hasCache(const std::string& key) const;

private:
    BuildCache() = default;
    mutable std::mutex m_mutex;
    std::unordered_map<std::string, std::string> m_cacheStore;
};

} // namespace nexus::core

#endif // NEXUS_BUILD_CACHE_HPP
