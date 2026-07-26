#include "nexus/ai/cicd/pipeline_manager.hpp"

namespace nexus::ai {

PipelineManager& PipelineManager::instance() {
    static PipelineManager inst;
    return inst;
}

std::string PipelineManager::generateGitHubActionsWorkflow(const std::string& buildType) {
    (void)buildType;
    return "name: C++ CI\non: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n    - uses: actions/checkout@v3\n    - name: Configure CMake\n      run: cmake -B build\n    - name: Build\n      run: cmake --build build\n    - name: Test\n      run: ctest --test-dir build";
}

std::vector<PipelineJob> PipelineManager::parsePipelineJobs(const std::string& configYaml) {
    (void)configYaml;
    return {
        {"build", "ubuntu-latest", {"checkout", "cmake build"}, true},
        {"test", "ubuntu-latest", {"ctest --test-dir build"}, true}
    };
}

} // namespace nexus::ai
