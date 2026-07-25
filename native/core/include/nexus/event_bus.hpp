#ifndef NEXUS_EVENT_BUS_HPP
#define NEXUS_EVENT_BUS_HPP

#include <string>
#include <functional>
#include <unordered_map>
#include <vector>
#include <mutex>
#include <any>

namespace nexus::core {

using EventCallback = std::function<void(const std::any&)>;

class EventBus {
public:
    static EventBus& instance();

    void subscribe(const std::string& eventName, EventCallback callback);
    void publish(const std::string& eventName, const std::any& payload);

private:
    EventBus() = default;
    std::unordered_map<std::string, std::vector<EventCallback>> m_listeners;
    std::mutex m_mutex;
};

} // namespace nexus::core

#endif // NEXUS_EVENT_BUS_HPP
