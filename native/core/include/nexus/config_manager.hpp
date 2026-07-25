#ifndef NEXUS_CONFIG_MANAGER_HPP
#define NEXUS_CONFIG_MANAGER_HPP

#include <string>
#include <unordered_map>
#include <mutex>

namespace nexus::core {

class ConfigManager {
public:
    static ConfigManager& instance();

    void setString(const std::string& key, const std::string& value);
    std::string getString(const std::string& key, const std::string& defaultValue = "") const;

    void setInt(const std::string& key, int value);
    int getInt(const std::string& key, int defaultValue = 0) const;

    void setBool(const std::string& key, bool value);
    bool getBool(const std::string& key, bool defaultValue = false) const;

private:
    ConfigManager() = default;
    mutable std::mutex m_mutex;
    std::unordered_map<std::string, std::string> m_settings;
};

} // namespace nexus::core

#endif // NEXUS_CONFIG_MANAGER_HPP
