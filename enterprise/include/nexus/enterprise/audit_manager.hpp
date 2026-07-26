#ifndef NEXUS_ENTERPRISE_AUDIT_MANAGER_HPP
#define NEXUS_ENTERPRISE_AUDIT_MANAGER_HPP

#include <string>
#include <vector>
#include <chrono>

namespace nexus::enterprise {

enum class EnterpriseAuditType {
    login, logout, workspaceAccess, aiRequest, gitOperation,
    deployment, policyChange, permissionChange, adminAction, securityAlert,
};

struct EnterpriseAuditEvent {
    std::string eventId;
    EnterpriseAuditType type;
    std::string actorId;
    std::string targetId;
    std::string orgId;
    std::string details;
    std::string ipAddress;
    std::chrono::system_clock::time_point timestamp;
};

struct EnterpriseAuditQuery {
    std::string orgId;
    std::string actorId;
    EnterpriseAuditType* typeFilter{nullptr};
    size_t limitResults{100};
};

class EnterpriseAuditManager {
public:
    static EnterpriseAuditManager& instance();

    EnterpriseAuditEvent logEvent(EnterpriseAuditType type,
                                   const std::string& actorId,
                                   const std::string& targetId,
                                   const std::string& orgId,
                                   const std::string& details,
                                   const std::string& ipAddress = "");

    std::vector<EnterpriseAuditEvent> queryEvents(
        const EnterpriseAuditQuery& query) const;

    size_t totalEventCount() const;
    void clearLog();

private:
    EnterpriseAuditManager() = default;
    std::vector<EnterpriseAuditEvent> _events;
};

} // namespace nexus::enterprise

#endif // NEXUS_ENTERPRISE_AUDIT_MANAGER_HPP
