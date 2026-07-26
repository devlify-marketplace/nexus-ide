#ifndef NEXUS_TESTING_MANAGER_HPP
#define NEXUS_TESTING_MANAGER_HPP

#include <string>

namespace nexus::ai {

class TestingManager {
public:
    static TestingManager& instance();

    bool initializeTestingSuite(const std::string& workspacePath);

private:
    TestingManager() = default;
};

} // namespace nexus::ai

#endif // NEXUS_TESTING_MANAGER_HPP
