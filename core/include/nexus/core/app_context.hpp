#ifndef NEXUS_CORE_APP_CONTEXT_HPP
#define NEXUS_CORE_APP_CONTEXT_HPP

#include <string>
#include <unordered_map>
#include <mutex>

namespace nexus::core {

class AppContext {
public:
    static AppContext& instance();

    void setEnvironmentVariable(const std::string& key, const std::string& val);
    std::string getEnvironmentVariable(const std::string& key) const;

    [[nodiscard]] std::string getVersion() const { return "1.0.0-RC"; }
    [[nodiscard]] std::string getPlatform() const { return "Linux x86_64 Native"; }

private:
    AppContext() = default;
    mutable std::mutex m_mutex;
    std::unordered_map<std::string, std::string> m_env;
};

} // namespace nexus::core

#endif // NEXUS_CORE_APP_CONTEXT_HPP
