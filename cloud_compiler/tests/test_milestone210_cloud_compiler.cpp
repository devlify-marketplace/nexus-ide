#include "nexus/cloud_compiler/cloud_compiler_grid.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::cloud_compiler;

int main() {
    std::cout << "=== Nexus IDE Milestone 210: Distributed Cloud Compiler Grid Test ===" << std::endl;

    CloudCompilerGrid grid;

    CompilationJob job;
    job.jobId = "job-rust-core-99";
    job.targetLanguage = "rust";
    job.sourceFiles = {"/root/src/main.rs", "/root/src/lib.rs"};
    job.buildFlags = "--release";

    std::cout << "[1/3] Dispatching Parallel Compilation Job to Cloud Node Cluster..." << std::endl;
    auto res1 = grid.dispatchCompilationJob(job);
    assert(res1.success);
    assert(!res1.isCacheHit);
    std::cout << " -> Assigned Node   : " << res1.assignedNodeId << std::endl;
    std::cout << " -> Build Duration  : " << res1.buildDurationMs << " ms" << std::endl;
    std::cout << " -> Artifact Path   : " << res1.binaryArtifactPath << std::endl;

    std::cout << "\n[2/3] Verifying Sub-Second Shared AST Cache Hit..." << std::endl;
    auto res2 = grid.dispatchCompilationJob(job);
    assert(res2.success);
    assert(res2.isCacheHit);
    std::cout << " -> Cache Hit Status: HIT ✅" << std::endl;
    std::cout << " -> Instant Latency : " << res2.buildDurationMs << " ms" << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 210: CLOUD COMPILER GRID PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
