#include "nexus/config_manager.hpp"

namespace nexus::core {

ConfigManager& ConfigManager::instance() {
    static ConfigManager inst;
    return inst;
}

void ConfigManager::setString(const std::string& key, const std::string& value) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_settings[key] = value;
}

std::string ConfigManager::getString(const std::string& key, const std::string& defaultValue) const {
    std::lock_guard<std::mutex> lock(m_mutex);
    auto it = m_settings.find(key);
    if (it != m_settings.end()) {
        return it->second;
    }
    return defaultValue;
}

void ConfigManager::setInt(const std::string& key, int value) {
    setString(key, std::to_string(value));
}

int ConfigManager::getInt(const std::string& key, int defaultValue) const {
    std::string val = getString(key);
    if (val.empty()) return defaultValue;
    try {
        return std::stoi(val);
    } catch (...) {
        return defaultValue;
    }
}

void ConfigManager::setBool(const std::string& key, bool value) {
    setString(key, value ? "true" : "false");
}

bool ConfigManager::getBool(const std::string& key, bool defaultValue) const {
    std::string val = getString(key);
    if (val.empty()) return defaultValue;
    return val == "true" || val == "1";
}

} // namespace nexus::core
