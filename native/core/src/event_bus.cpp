#include "nexus/event_bus.hpp"

namespace nexus::core {

EventBus& EventBus::instance() {
    static EventBus inst;
    return inst;
}

void EventBus::subscribe(const std::string& eventName, EventCallback callback) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_listeners[eventName].push_back(callback);
}

void EventBus::publish(const std::string& eventName, const std::any& payload) {
    std::vector<EventCallback> targets;
    {
        std::lock_guard<std::mutex> lock(m_mutex);
        auto it = m_listeners.find(eventName);
        if (it != m_listeners.end()) {
            targets = it->second;
        }
    }
    for (const auto& cb : targets) {
        cb(payload);
    }
}

} // namespace nexus::core
