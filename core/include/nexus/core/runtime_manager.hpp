#ifndef NEXUS_CORE_RUNTIME_MANAGER_HPP
#define NEXUS_CORE_RUNTIME_MANAGER_HPP

#include <memory>
#include <string>
#include <vector>
#include <mutex>

namespace nexus::runtime {

enum class State {
    UNINITIALIZED,
    INITIALIZING,
    RUNNING,
    SHUTTING_DOWN,
    SHUTDOWN
};

class RuntimeManager {
public:
    static RuntimeManager& instance();

    bool initialize();
    void shutdown();
    [[nodiscard]] State getState() const { return m_state; }
    [[nodiscard]] bool isRunning() const { return m_state == State::RUNNING; }

private:
    RuntimeManager() = default;
    ~RuntimeManager() = default;
    State m_state{State::UNINITIALIZED};
    mutable std::mutex m_mutex;
};

} // namespace nexus::runtime

#endif // NEXUS_CORE_RUNTIME_MANAGER_HPP
