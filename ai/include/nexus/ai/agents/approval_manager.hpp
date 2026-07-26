#ifndef NEXUS_APPROVAL_MANAGER_HPP
#define NEXUS_APPROVAL_MANAGER_HPP

#include <string>
#include <vector>
#include <functional>
#include <mutex>

namespace nexus::ai {

enum class ActionRiskLevel {
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL
};

struct ActionRequest {
    std::string requestId;
    std::string toolName;
    std::string description;
    ActionRiskLevel riskLevel;
    bool approved{false};
};

using ApprovalCallback = std::function<bool(const ActionRequest& request)>;

class ApprovalManager {
public:
    static ApprovalManager& instance();

    void setApprovalCallback(ApprovalCallback callback);
    bool requestApproval(const std::string& toolName, const std::string& description, ActionRiskLevel risk);
    void setAutoApprovalForLowRisk(bool enabled);
    std::vector<ActionRequest> getApprovalAuditLog() const;

private:
    ApprovalManager() = default;
    mutable std::mutex m_mutex;
    ApprovalCallback m_callback;
    bool m_autoApproveLowRisk{true};
    std::vector<ActionRequest> m_auditLog;
};

} // namespace nexus::ai

#endif // NEXUS_APPROVAL_MANAGER_HPP
