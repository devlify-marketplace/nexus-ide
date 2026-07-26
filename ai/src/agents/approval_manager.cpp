#include "nexus/ai/agents/approval_manager.hpp"

namespace nexus::ai {

ApprovalManager& ApprovalManager::instance() {
    static ApprovalManager inst;
    return inst;
}

void ApprovalManager::setApprovalCallback(ApprovalCallback callback) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_callback = callback;
}

bool ApprovalManager::requestApproval(const std::string& toolName, const std::string& description, ActionRiskLevel risk) {
    std::lock_guard<std::mutex> lock(m_mutex);
    ActionRequest req;
    req.requestId = "REQ_" + std::to_string(m_auditLog.size() + 1);
    req.toolName = toolName;
    req.description = description;
    req.riskLevel = risk;

    if (m_autoApproveLowRisk && risk == ActionRiskLevel::LOW) {
        req.approved = true;
    } else if (m_callback) {
        req.approved = m_callback(req);
    } else {
        req.approved = false; // Safe default
    }

    m_auditLog.push_back(req);
    return req.approved;
}

void ApprovalManager::setAutoApprovalForLowRisk(bool enabled) {
    std::lock_guard<std::mutex> lock(m_mutex);
    m_autoApproveLowRisk = enabled;
}

std::vector<ActionRequest> ApprovalManager::getApprovalAuditLog() const {
    std::lock_guard<std::mutex> lock(m_mutex);
    return m_auditLog;
}

} // namespace nexus::ai
