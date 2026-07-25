#include "nexus/task_scheduler.hpp"

namespace nexus::core {

TaskScheduler::TaskScheduler(std::size_t numThreads) {
    if (numThreads == 0) numThreads = 2;
    for (std::size_t i = 0; i < numThreads; ++i) {
        m_workers.emplace_back([this]() {
            while (true) {
                ScheduledTask task;
                {
                    std::unique_lock<std::mutex> lock(this->m_queueMutex);
                    this->m_cv.wait(lock, [this]() {
                        return this->m_stop || !this->m_tasks.empty();
                    });
                    if (this->m_stop && this->m_tasks.empty()) {
                        return;
                    }
                    task = this->m_tasks.top();
                    this->m_tasks.pop();
                }
                task.work();
            }
        });
    }
}

TaskScheduler::~TaskScheduler() {
    shutdown();
}

void TaskScheduler::shutdown() {
    {
        std::unique_lock<std::mutex> lock(m_queueMutex);
        if (m_stop) return;
        m_stop = true;
    }
    m_cv.notify_all();
    for (std::thread& worker : m_workers) {
        if (worker.joinable()) {
            worker.join();
        }
    }
    m_workers.clear();
}

} // namespace nexus::core
