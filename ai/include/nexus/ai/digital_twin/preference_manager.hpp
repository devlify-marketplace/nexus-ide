#ifndef NEXUS_PREFERENCE_MANAGER_HPP
#define NEXUS_PREFERENCE_MANAGER_HPP

#include <string>
#include <unordered_map>

namespace nexus::ai {

class PreferenceManager {
public:
    static PreferenceManager& instance();

    void setPreference(const std::string& key, const std::string& value);
    std::string getPreference(const std::string& key, const std::string& defaultVal = "") const;

private:
    PreferenceManager() = default;
    std::unordered_map<std::string, std::string> m_preferences;
};

} // namespace nexus::ai

#endif // NEXUS_PREFERENCE_MANAGER_HPP
