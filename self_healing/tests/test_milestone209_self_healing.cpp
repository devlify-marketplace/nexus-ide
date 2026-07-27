#include "nexus/self_healing/build_interceptor.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::self_healing;

int main() {
    std::cout << "=== Nexus IDE Milestone 209: Self-Healing Build Interceptor Test ===" << std::endl;

    SelfHealingInterceptor interceptor;

    std::string mockStderr = "error[E0425]: cannot find value `user_session` in this scope --> src/main.rs:42:12";

    std::cout << "[1/3] Intercepting & Parsing Compiler Stderr Output..." << std::endl;
    auto errors = interceptor.parseStderrLogs(mockStderr);
    assert(!errors.empty());
    std::cout << " -> Parsed Error Code : " << errors[0].errorCode << std::endl;
    std::cout << " -> Target File Line  : " << errors[0].filePath << ":" << errors[0].line << std::endl;
    std::cout << " -> Error Message     : " << errors[0].errorMessage << std::endl;

    std::cout << "\n[2/3] Generating Autonomous Healing Diff Patch..." << std::endl;
    auto patch = interceptor.generateHealingPatch(errors[0]);
    std::cout << " -> Patch ID          : " << patch.patchId << std::endl;
    std::cout << " -> Confidence Score  : " << (patch.confidenceScore * 100) << "%" << std::endl;
    std::cout << " -> Original Code     : " << patch.originalContent << std::endl;
    std::cout << " -> Fixed Replacement : " << patch.replacementContent << std::endl;
    assert(patch.confidenceScore >= 0.95);

    std::cout << "\n[3/3] Applying Self-Healing Diff Patch to Workspace..." << std::endl;
    bool applied = interceptor.applyPatchToWorkspace(patch);
    assert(applied);
    std::cout << " -> Workspace Self-Healing Diff Applied: SUCCESS ✅" << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 209: SELF-HEAVY INTERCEPTOR PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
