#ifndef NEXUS_SECURITY_ADVISOR_HPP
#define NEXUS_SECURITY_ADVISOR_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct SecurityIssue {
    std::string severity; // "HIGH", "MEDIUM", "LOW"
    std::string type;     // "HardcodedSecret", "BufferOverflow", "UnsafeAPI"
    std::string filePath;
    size_t lineNumber;
    std::string remediation;
};

class SecurityAdvisor {
public:
    static SecurityAdvisor& instance();

    std::vector<SecurityIssue> scanWorkspaceSecurity(const std::string& workspacePath);

private:
    SecurityAdvisor() = default;
};

} // namespace nexus::ai

#endif // NEXUS_SECURITY_ADVISOR_HPP
