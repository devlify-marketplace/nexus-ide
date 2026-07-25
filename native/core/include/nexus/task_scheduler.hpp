#ifndef NEXUS_TASK_SCHEDULER_HPP
#define NEXUS_TASK_SCHEDULER_HPP

#include <functional>
#include <future>
#include <queue>
#include <vector>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <atomic>

namespace nexus::core {

enum class TaskPriority {
    CRITICAL,
    HIGH,
    NORMAL,
    LOW
};

struct ScheduledTask {
    TaskPriority priority;
    std::function<void()> work;

    bool operator<(const ScheduledTask& other) const {
        return static_cast<int>(priority) < static_cast<int>(other.priority);
    }
};

class TaskScheduler {
public:
    explicit TaskScheduler(std::size_t numThreads = std::thread::hardware_concurrency());
    ~TaskScheduler();

    template<typename F, typename... Args>
    auto submit(TaskPriority priority, F&& f, Args&&... args)
        -> std::future<typename std::invoke_result<F, Args...>::type> {
        using return_type = typename std::invoke_result<F, Args...>::type;

        auto task = std::make_shared<std::packaged_task<return_type()>>(
            std::bind(std::forward<F>(f), std::forward<Args>(args)...)
        );

        std::future<return_type> res = task->get_future();
        {
            std::unique_lock<std::mutex> lock(m_queueMutex);
            if (m_stop) {
                throw std::runtime_error("Submit on stopped TaskScheduler");
            }
            m_tasks.push({priority, [task]() { (*task)(); }});
        }
        m_cv.notify_one();
        return res;
    }

    void shutdown();
    [[nodiscard]] std::size_t getActiveThreadCount() const { return m_workers.size(); }

private:
    std::vector<std::thread> m_workers;
    std::priority_queue<ScheduledTask> m_tasks;
    std::mutex m_queueMutex;
    std::condition_variable m_cv;
    std::atomic<bool> m_stop{false};
};

} // namespace nexus::core

#endif // NEXUS_TASK_SCHEDULER_HPP
