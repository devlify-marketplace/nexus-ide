#include "nexus/command_manager.hpp"

namespace nexus::core {

CommandManager& CommandManager::instance() {
    static CommandManager inst;
    return inst;
}

void CommandManager::registerCommand(const std::string& commandId, CommandHandler handler) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_commands[commandId] = handler;
}

bool CommandManager::executeCommand(const std::string& commandId) {
    CommandHandler handler;
    {
        std::lock_guard<std::mutex> lock(m_mutex);
        auto it = m_commands.find(commandId);
        if (it == m_commands.end()) return false;
        handler = it->second;
    }
    if (handler) {
        handler();
        return true;
    }
    return false;
}

} // namespace nexus::core
