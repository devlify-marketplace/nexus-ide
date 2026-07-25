#include "nexus/core/app_context.hpp"

namespace nexus::core {

AppContext& AppContext::instance() {
    static AppContext inst;
    return inst;
}

void AppContext::setEnvironmentVariable(const std::string& key, const std::string& val) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_env[key] = val;
}

std::string AppContext::getEnvironmentVariable(const std::string& key) const {
    std::lock_guard<std::mutex> lock(m_mutex);
    auto it = m_env.find(key);
    if (it != m_env.end()) return it->second;
    return "";
}

} // namespace nexus::core
