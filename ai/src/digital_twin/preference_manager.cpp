#include "nexus/ai/digital_twin/preference_manager.hpp"

namespace nexus::ai {

PreferenceManager& PreferenceManager::instance() {
    static PreferenceManager inst;
    return inst;
}

void PreferenceManager::setPreference(const std::string& key, const std::string& value) {
    m_preferences[key] = value;
}

std::string PreferenceManager::getPreference(const std::string& key, const std::string& defaultVal) const {
    auto it = m_preferences.find(key);
    if (it != m_preferences.end()) return it->second;
    return defaultVal;
}

} // namespace nexus::ai
