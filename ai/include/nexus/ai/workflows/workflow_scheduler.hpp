#ifndef NEXUS_WORKFLOW_SCHEDULER_HPP
#define NEXUS_WORKFLOW_SCHEDULER_HPP

#include <string>
#include <vector>
#include <chrono>

namespace nexus::ai {

enum class ScheduleType {
    ONE_TIME,
    RECURRING,
    CRON
};

struct ScheduledTask {
    std::string taskId;
    std::string workflowTemplate;
    ScheduleType scheduleType{ScheduleType::ONE_TIME};
    std::string cronExpression; // "0 9 * * 1-5" (weekdays at 9am)
    bool isActive{true};
};

class WorkflowScheduler {
public:
    static WorkflowScheduler& instance();

    std::string scheduleTask(const std::string& workflowTemplate, ScheduleType type,
                              const std::string& cronExpr = "");
    bool cancelTask(const std::string& taskId);
    std::vector<ScheduledTask> listPendingTasks();

private:
    WorkflowScheduler() = default;
};

} // namespace nexus::ai

#endif // NEXUS_WORKFLOW_SCHEDULER_HPP
