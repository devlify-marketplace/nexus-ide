#include "nexus/build_cache.hpp"

namespace nexus::core {

BuildCache& BuildCache::instance() {
    static BuildCache inst;
    return inst;
}

void BuildCache::putCache(const std::string& key, const std::string& artifactPath) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_cacheStore[key] = artifactPath;
}

std::string BuildCache::getCache(const std::string& key) const {
    std::lock_guard<std::mutex> lock(m_mutex);
    auto it = m_cacheStore.find(key);
    if (it != m_cacheStore.end()) {
        return it->second;
    }
    return "";
}

bool BuildCache::hasCache(const std::string& key) const {
    std::lock_guard<std::mutex> lock(m_mutex);
    return m_cacheStore.find(key) != m_cacheStore.end();
}

} // namespace nexus::core
