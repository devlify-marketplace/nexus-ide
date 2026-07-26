#include "nexus/ai/software_engineer/security_advisor.hpp"

namespace nexus::ai {

SecurityAdvisor& SecurityAdvisor::instance() {
    static SecurityAdvisor inst;
    return inst;
}

std::vector<SecurityIssue> SecurityAdvisor::scanWorkspaceSecurity(const std::string& workspacePath) {
    (void)workspacePath;
    return {
        {"HIGH", "UnsafeAPI", "src/legacy.cpp", 102, "Replace strcpy with std::string copy or strncpy_s"},
        {"MEDIUM", "HardcodedSecret", "config/settings.json", 15, "Store secret key in environment variables or key vault"}
    };
}

} // namespace nexus::ai
