#include <iostream>
#include <cassert>
#include "nexus/git/git_platform.hpp"

using namespace nexus::git;
using namespace nexus::collaboration;

int main() {
    std::cout << "=== Nexus IDE Phase 6: Git Platform & Collaboration Engine Test Suite ===" << std::endl;

    // 1. Repository & Branch Manager
    std::cout << "[1/4] Testing Git Repository & Branch Manager..." << std::endl;
    assert(GitRepositoryManager::instance().openRepository("/workspace/nexus"));
    GitRepositoryManager::instance().checkoutBranch("feature/phase6-git");
    assert(GitRepositoryManager::instance().getCurrentBranch() == "feature/phase6-git");
    std::cout << " -> Repository & Branch Manager OK!" << std::endl;

    // 2. Commit Manager & Staging
    std::cout << "[2/4] Testing Commit Manager & Staging..." << std::endl;
    CommitManager::instance().stageFile("src/main.cpp");
    assert(CommitManager::instance().commitStaged("feat: implement Phase 6 Git Platform"));
    auto history = CommitManager::instance().getHistory();
    assert(!history.empty());
    assert(history[0].message == "feat: implement Phase 6 Git Platform");
    std::cout << " -> Commit Manager OK!" << std::endl;

    // 3. Diff Engine
    std::cout << "[3/4] Testing Diff Engine..." << std::endl;
    DiffEngine diff;
    std::string res = diff.generateDiff("old line", "new line");
    assert(!res.empty());
    std::cout << " -> Diff Engine OK!" << std::endl;

    // 4. Collaboration Engine
    std::cout << "[4/4] Testing Collaboration Workspace Session Engine..." << std::endl;
    assert(CollaborationEngine::instance().connectSession("wss://nexus-collab.dev/room/101"));
    assert(CollaborationEngine::instance().isConnected());
    std::cout << " -> Collaboration Engine OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 6: GIT PLATFORM & COLLABORATION ENGINE TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
