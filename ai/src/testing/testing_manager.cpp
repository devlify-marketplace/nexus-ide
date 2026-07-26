#include "nexus/ai/testing/testing_manager.hpp"

namespace nexus::ai {

TestingManager& TestingManager::instance() {
    static TestingManager inst;
    return inst;
}

bool TestingManager::initializeTestingSuite(const std::string& workspacePath) {
    (void)workspacePath;
    return true;
}

} // namespace nexus::ai
