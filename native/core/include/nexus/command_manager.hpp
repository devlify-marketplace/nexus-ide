#ifndef NEXUS_COMMAND_MANAGER_HPP
#define NEXUS_COMMAND_MANAGER_HPP

#include <string>
#include <functional>
#include <unordered_map>
#include <mutex>

namespace nexus::core {

using CommandHandler = std::function<void()>;

class CommandManager {
public:
    static CommandManager& instance();

    void registerCommand(const std::string& commandId, CommandHandler handler);
    bool executeCommand(const std::string& commandId);

private:
    CommandManager() = default;
    std::mutex m_mutex;
    std::unordered_map<std::string, CommandHandler> m_commands;
};

} // namespace nexus::core

#endif // NEXUS_COMMAND_MANAGER_HPP
