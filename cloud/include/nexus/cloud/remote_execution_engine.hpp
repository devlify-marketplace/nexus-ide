#ifndef NEXUS_REMOTE_EXECUTION_ENGINE_HPP
#define NEXUS_REMOTE_EXECUTION_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

enum class ExecutionTarget { LOCAL, REMOTE_SSH, CONTAINER, VM };

enum class JobStatus { QUEUED, RUNNING, SUCCEEDED, FAILED, CANCELLED };

struct RemoteJob {
    std::string jobId;
    std::string command;
    ExecutionTarget target{ExecutionTarget::REMOTE_SSH};
    JobStatus status{JobStatus::QUEUED};
    std::string stdoutOutput;
    int exitCode{-1};
};

class RemoteExecutionEngine {
public:
    static RemoteExecutionEngine& instance();

    RemoteJob submitJob(const std::string& command,
                         ExecutionTarget target,
                         const std::string& remoteHostId);
    bool cancelJob(const std::string& jobId);
    RemoteJob queryJob(const std::string& jobId);
    std::vector<RemoteJob> listActiveJobs(const std::string& remoteHostId);

private:
    RemoteExecutionEngine() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_REMOTE_EXECUTION_ENGINE_HPP
