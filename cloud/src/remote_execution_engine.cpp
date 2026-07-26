#include "nexus/cloud/remote_execution_engine.hpp"

namespace nexus::cloud {

RemoteExecutionEngine& RemoteExecutionEngine::instance() {
    static RemoteExecutionEngine inst;
    return inst;
}

RemoteJob RemoteExecutionEngine::submitJob(const std::string& command,
                                             ExecutionTarget target,
                                             const std::string& remoteHostId) {
    (void)remoteHostId;
    RemoteJob job;
    job.jobId         = "job-" + command.substr(0, 8) + "-001";
    job.command       = command;
    job.target        = target;
    job.status        = JobStatus::SUCCEEDED;
    job.stdoutOutput  = "[remote] " + command + ": OK\n";
    job.exitCode      = 0;
    return job;
}

bool RemoteExecutionEngine::cancelJob(const std::string& jobId) {
    (void)jobId;
    return true;
}

RemoteJob RemoteExecutionEngine::queryJob(const std::string& jobId) {
    RemoteJob job;
    job.jobId    = jobId;
    job.status   = JobStatus::SUCCEEDED;
    job.exitCode = 0;
    return job;
}

std::vector<RemoteJob> RemoteExecutionEngine::listActiveJobs(const std::string& remoteHostId) {
    (void)remoteHostId;
    return {
        {"job-cmake-001", "cmake --build .",     ExecutionTarget::REMOTE_SSH, JobStatus::RUNNING,   "", -1},
        {"job-tests-002", "ctest --output-on-failure", ExecutionTarget::REMOTE_SSH, JobStatus::QUEUED, "", -1},
    };
}

} // namespace nexus::cloud
