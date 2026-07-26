#include <iostream>
#include <cassert>
#include <cmath>
#include "nexus/enterprise/security/zero_trust_engine.hpp"
#include "nexus/enterprise/security/secrets_manager.hpp"
#include "nexus/enterprise/security/compliance_manager.hpp"
#include "nexus/enterprise/security/threat_detection_engine.hpp"

using namespace nexus::enterprise::security;

int main() {
    std::cout << "=== Nexus IDE Milestone 187: Enterprise Security Platform ===" << std::endl;

    // 1. Zero Trust Engine ────────────────────────────────────────────────
    std::cout << "[1/4] Testing ZeroTrustEngine..." << std::endl;
    auto& zt = ZeroTrustEngine::instance();

    // Register a fully trusted device
    auto dev = zt.registerDevice("dev-mbp-001", "user-alice", "macos",
                                  true, true, true);
    assert(dev.trustLevel == TrustLevel::verified);
    assert(dev.encryptionEnabled && dev.firewallEnabled && dev.patchedRecently);

    // Partially hardened device → high trust
    auto dev2 = zt.registerDevice("dev-win-001", "user-bob", "windows",
                                   true, true, false);
    assert(dev2.trustLevel == TrustLevel::high);

    // Unhardened device → low trust
    auto dev3 = zt.registerDevice("dev-old-001", "user-guest", "linux",
                                   false, false, false);
    assert(dev3.trustLevel == TrustLevel::low);

    // findDevice
    assert(zt.findDevice("dev-mbp-001") != nullptr);
    assert(zt.findDevice("nonexistent-device") == nullptr);

    // Access decision — compliant session (MFA + verified device, internal IP)
    AuthContext goodCtx;
    goodCtx.sessionId = "sess-001";
    goodCtx.userId    = "user-alice";
    goodCtx.deviceId  = "dev-mbp-001";
    goodCtx.ipAddress = "10.0.1.50";
    goodCtx.completedFactors = {AuthFactor::password, AuthFactor::totp};
    goodCtx.trustLevel = TrustLevel::verified;
    auto decision = zt.evaluate(goodCtx);
    assert(decision.allowed);

    // Access decision — no factors completed → denied
    AuthContext noMfaCtx;
    noMfaCtx.sessionId = "sess-002";
    noMfaCtx.deviceId  = "dev-old-001";
    noMfaCtx.trustLevel = TrustLevel::low;
    auto denied = zt.evaluate(noMfaCtx);
    assert(!denied.allowed);

    // Risk score calculation
    double risk = zt.computeRiskScore(noMfaCtx);
    assert(risk > 0.0 && risk <= 1.0);

    assert(zt.allDevices().size() >= 3);
    std::cout << " -> ZeroTrustEngine OK! (3 devices, trust levels, access decisions, risk score)"
              << std::endl;

    // 2. Secrets + Certificate Manager ───────────────────────────────────
    std::cout << "[2/4] Testing SecretsManager & CertificateManager..." << std::endl;
    auto& secMgr  = SecretsManager::instance();
    auto& certMgr = CertificateManager::instance();

    // Store secrets
    auto apiKey = secMgr.storeSecret("nexus-api-key",
                                      SecretType::apiKey,
                                      "enc:aes256gcm:abc123",
                                      "org-nexus");
    assert(!apiKey.secretId.empty());
    assert(apiKey.version == 1);
    assert(apiKey.active);

    auto dbCred = secMgr.storeSecret("postgres-prod",
                                      SecretType::databaseCredential,
                                      "enc:aes256gcm:xyz789",
                                      "org-nexus");
    assert(secMgr.activeSecretCount() >= 2);

    // Read secret
    auto readResult = secMgr.readSecret(apiKey.secretId, "user-alice");
    assert(readResult.has_value());
    assert(readResult->encryptedValue == "enc:aes256gcm:abc123");

    // Read non-existent → nullopt
    assert(!secMgr.readSecret("sec-nonexistent", "user-alice").has_value());

    // Rotate secret
    auto rotated = secMgr.rotateSecret(apiKey.secretId, "enc:aes256gcm:rotated456");
    assert(rotated.version == 2);
    assert(!rotated.rotationPending);

    // Deactivate secret
    assert(secMgr.deactivateSecret(dbCred.secretId));
    assert(!secMgr.readSecret(dbCred.secretId, "user-alice").has_value());

    // Certificate lifecycle
    auto cert = certMgr.issueCertificate("nexus.io", "org-nexus",
                                          "2026-01-01", "2027-01-01");
    assert(!cert.certId.empty());
    assert(!cert.revoked && !cert.pinned);

    assert(certMgr.pinCertificate(cert.certId));
    assert(certMgr.findCert(cert.certId)->pinned);

    assert(certMgr.renewCertificate(cert.certId, "2028-01-01"));
    assert(certMgr.findCert(cert.certId)->notAfter == "2028-01-01");

    auto cert2 = certMgr.issueCertificate("api.nexus.io", "org-nexus",
                                            "2026-01-01", "2027-06-01");
    assert(certMgr.revokeCertificate(cert2.certId));
    assert(certMgr.findCert(cert2.certId)->revoked);
    assert(certMgr.activeCertCount() == 1); // cert2 is revoked

    // Pinning a revoked cert should fail
    assert(!certMgr.pinCertificate(cert2.certId));

    std::cout << " -> SecretsManager & CertificateManager OK! "
                 "(store/read/rotate/deactivate; issue/pin/renew/revoke)" << std::endl;

    // 3. Compliance Manager + Governance ─────────────────────────────────
    std::cout << "[3/4] Testing ComplianceManager & GovernanceManager..." << std::endl;
    auto& compMgr = ComplianceManager::instance();
    auto& govMgr  = GovernanceManager::instance();

    // Register SOC 2 Type II controls
    auto ctrl1 = compMgr.registerControl("CC6.1 Logical Access Controls",
                                          ComplianceFramework::soc2TypeII,
                                          "RBAC enforced on all resources");
    auto ctrl2 = compMgr.registerControl("CC7.2 Monitoring & Alerting",
                                          ComplianceFramework::soc2TypeII,
                                          "Threat detection active 24/7");
    auto ctrl3 = compMgr.registerControl("CC9.2 Risk Mitigation",
                                          ComplianceFramework::soc2TypeII,
                                          "Zero Trust architecture deployed");

    assert(compMgr.markControlCompliant(ctrl1.controlId));
    assert(compMgr.markControlCompliant(ctrl2.controlId));
    assert(compMgr.markControlCompliant(ctrl3.controlId));

    auto report = compMgr.generateReport("org-nexus", ComplianceFramework::soc2TypeII);
    assert(report.totalControls    == 3);
    assert(report.compliantControls == 3);
    assert(report.nonCompliantControls == 0);
    assert(report.complianceScorePct > 99.0);
    assert(report.certified);

    // Non-compliant control
    auto ctrl4 = compMgr.registerControl("A.8.1 HIPAA PHI Access",
                                          ComplianceFramework::hipaa,
                                          "Pending audit");
    assert(compMgr.markControlNonCompliant(ctrl4.controlId));
    auto hipaaReport = compMgr.generateReport("org-nexus", ComplianceFramework::hipaa);
    assert(hipaaReport.nonCompliantControls == 1);
    assert(!hipaaReport.certified);

    // Governance policies
    auto wsPolicy = govMgr.createPolicy("Workspace Access Policy", "org-nexus", "workspace");
    auto aiPolicy = govMgr.createPolicy("AI Usage Policy",          "org-nexus", "ai");
    assert(!wsPolicy.enforced); // newly created — not yet enforced

    assert(govMgr.enforcePolicy(wsPolicy.policyId));
    assert(govMgr.enforcePolicy(aiPolicy.policyId));
    assert(govMgr.enforcedPolicyCount() == 2);

    assert(govMgr.suspendPolicy(aiPolicy.policyId));
    assert(govMgr.enforcedPolicyCount() == 1);

    std::cout << " -> ComplianceManager & GovernanceManager OK! "
                 "(SOC2 100%, HIPAA non-compliant detected, governance enforce/suspend)"
              << std::endl;

    // 4. Threat Detection Engine ──────────────────────────────────────────
    std::cout << "[4/4] Testing ThreatDetectionEngine..." << std::endl;
    auto& tde = ThreatDetectionEngine::instance();
    tde.clearAll();

    auto t1 = tde.detectThreat(ThreatCategory::bruteForce,
                                ThreatSeverity::high,
                                "user-unknown",
                                "auth-service",
                                "org-nexus",
                                "500 failed logins in 60s",
                                "192.168.99.1");

    auto t2 = tde.detectThreat(ThreatCategory::privilegeEscalation,
                                ThreatSeverity::critical,
                                "user-malicious",
                                "admin-panel",
                                "org-nexus",
                                "Attempted role elevation to sysadmin");

    auto t3 = tde.detectThreat(ThreatCategory::apiAbuse,
                                ThreatSeverity::medium,
                                "user-bob",
                                "ai-gateway",
                                "org-nexus",
                                "Exceeded rate limit 10x in 5 minutes");

    assert(!t1.threatId.empty());
    assert(t2.severity == ThreatSeverity::critical);
    assert(!t1.resolved && !t2.resolved && !t3.resolved);

    auto orgThreats = tde.threatsForOrg("org-nexus");
    assert(orgThreats.size() == 3);

    // Resolve one
    assert(tde.resolveThreat(t1.threatId));
    auto unresolved = tde.unresolvedThreats("org-nexus");
    assert(unresolved.size() == 2);

    // Summary
    auto summary = tde.generateSummary("org-nexus");
    assert(summary.totalThreats    == 3);
    assert(summary.criticalThreats == 1);
    assert(summary.highThreats     == 1);
    assert(summary.resolvedThreats == 1);
    assert(summary.riskScore       >  0.0);
    assert(summary.riskScore       <= 1.0);

    // Unknown org → empty summary
    auto empty = tde.generateSummary("org-unknown");
    assert(empty.totalThreats == 0 && empty.riskScore == 0.0);

    std::cout << " -> ThreatDetectionEngine OK! (3 threats, brute force / privilege escalation / "
                 "API abuse, resolve, summary)" << std::endl;

    std::cout << "\n============================================================" << std::endl;
    std::cout << "MILESTONE 187: ENTERPRISE SECURITY PLATFORM PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;
    return 0;
}
