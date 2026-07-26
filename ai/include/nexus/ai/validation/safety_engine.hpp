#ifndef NEXUS_SAFETY_ENGINE_HPP
#define NEXUS_SAFETY_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct SafetyViolation {
    std::string violationType;  // "MISSING_APPROVAL_GATE", "PLAINTEXT_CREDENTIAL", "UNPROTECTED_FS_WRITE"
    std::string location;
    std::string severity;       // "CRITICAL", "HIGH", "MEDIUM"
    std::string remediation;
};

struct SafetyReport {
    size_t subsystemsAudited{0};
    size_t violationsFound{0};
    std::vector<SafetyViolation> violations;
    bool allApprovalGatesEnforced{false};
    bool credentialsEncrypted{false};
    bool privacyDefaultsSecure{false};
    bool certified{false};
};

class SafetyEngine {
public:
    static SafetyEngine& instance();

    SafetyReport auditFullPlatform();
    bool verifyApprovalGates();
    bool verifyCredentialHandling();
    bool verifyPrivacyDefaults();

private:
    SafetyEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_SAFETY_ENGINE_HPP
