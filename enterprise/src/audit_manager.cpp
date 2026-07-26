#include "nexus/enterprise/audit_manager.hpp"
#include <algorithm>

namespace nexus::enterprise {

EnterpriseAuditManager& EnterpriseAuditManager::instance() {
    static EnterpriseAuditManager inst;
    return inst;
}

EnterpriseAuditEvent EnterpriseAuditManager::logEvent(
    EnterpriseAuditType type,
    const std::string& actorId,
    const std::string& targetId,
    const std::string& orgId,
    const std::string& details,
    const std::string& ipAddress) {
    EnterpriseAuditEvent ev;
    ev.eventId   = "evt-" + std::to_string(_events.size() + 1);
    ev.type      = type;
    ev.actorId   = actorId;
    ev.targetId  = targetId;
    ev.orgId     = orgId;
    ev.details   = details;
    ev.ipAddress = ipAddress;
    ev.timestamp = std::chrono::system_clock::now();
    _events.push_back(ev);
    return _events.back();
}

std::vector<EnterpriseAuditEvent> EnterpriseAuditManager::queryEvents(
    const EnterpriseAuditQuery& query) const {
    std::vector<EnterpriseAuditEvent> result;
    for (const auto& ev : _events) {
        if (!query.orgId.empty()    && ev.orgId   != query.orgId)   continue;
        if (!query.actorId.empty()  && ev.actorId != query.actorId) continue;
        if (query.typeFilter        && ev.type    != *query.typeFilter) continue;
        result.push_back(ev);
        if (result.size() >= query.limitResults) break;
    }
    return result;
}

size_t EnterpriseAuditManager::totalEventCount() const { return _events.size(); }
void   EnterpriseAuditManager::clearLog()               { _events.clear(); }

} // namespace nexus::enterprise
