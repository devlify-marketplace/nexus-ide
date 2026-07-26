#include "nexus/enterprise/security/secrets_manager.hpp"
#include <algorithm>

namespace nexus::enterprise::security {

// ── SecretsManager ──────────────────────────────────────────────────────────

SecretsManager& SecretsManager::instance() {
    static SecretsManager inst;
    return inst;
}

Secret SecretsManager::storeSecret(const std::string& name,
                                    SecretType type,
                                    const std::string& encryptedValue,
                                    const std::string& orgId) {
    Secret s;
    s.secretId       = "sec-" + std::to_string(
        std::hash<std::string>{}(orgId + name) & 0xFFFFFF);
    s.name           = name;
    s.type           = type;
    s.encryptedValue = encryptedValue;
    s.orgId          = orgId;
    s.version        = 1;
    s.rotationPending = false;
    s.active         = true;
    _secrets.push_back(s);
    return _secrets.back();
}

std::optional<Secret> SecretsManager::readSecret(const std::string& secretId,
                                                   const std::string& /*actorId*/) const {
    // Production: check RBAC + audit log access.
    for (const auto& s : _secrets) {
        if (s.secretId == secretId && s.active) return s;
    }
    return std::nullopt;
}

Secret SecretsManager::rotateSecret(const std::string& secretId,
                                     const std::string& newEncryptedValue) {
    for (auto& s : _secrets) {
        if (s.secretId == secretId) {
            s.encryptedValue  = newEncryptedValue;
            s.version++;
            s.rotationPending = false;
            return s;
        }
    }
    // Return empty sentinel (production: throw or return error variant)
    return Secret{};
}

bool SecretsManager::deactivateSecret(const std::string& secretId) {
    for (auto& s : _secrets) {
        if (s.secretId == secretId) { s.active = false; return true; }
    }
    return false;
}

const std::vector<Secret>& SecretsManager::allSecrets() const { return _secrets; }

size_t SecretsManager::activeSecretCount() const {
    return static_cast<size_t>(
        std::count_if(_secrets.begin(), _secrets.end(),
                      [](const Secret& s) { return s.active; }));
}

// ── CertificateManager ───────────────────────────────────────────────────────

CertificateManager& CertificateManager::instance() {
    static CertificateManager inst;
    return inst;
}

CertificateRecord CertificateManager::issueCertificate(
    const std::string& commonName,
    const std::string& orgId,
    const std::string& notBefore,
    const std::string& notAfter) {
    CertificateRecord r;
    r.certId     = "cert-" + std::to_string(
        std::hash<std::string>{}(orgId + commonName + notAfter) & 0xFFFFFF);
    r.commonName = commonName;
    r.orgId      = orgId;
    r.pemChain   = "-----BEGIN CERTIFICATE-----\n[" + commonName + "]\n-----END CERTIFICATE-----";
    r.notBefore  = notBefore;
    r.notAfter   = notAfter;
    r.revoked    = false;
    r.pinned     = false;
    _certs.push_back(r);
    return _certs.back();
}

bool CertificateManager::revokeCertificate(const std::string& certId) {
    for (auto& c : _certs) {
        if (c.certId == certId) { c.revoked = true; return true; }
    }
    return false;
}

bool CertificateManager::pinCertificate(const std::string& certId) {
    for (auto& c : _certs) {
        if (c.certId == certId && !c.revoked) { c.pinned = true; return true; }
    }
    return false;
}

bool CertificateManager::renewCertificate(const std::string& certId,
                                            const std::string& newNotAfter) {
    for (auto& c : _certs) {
        if (c.certId == certId && !c.revoked) {
            c.notAfter = newNotAfter;
            return true;
        }
    }
    return false;
}

const CertificateRecord* CertificateManager::findCert(
    const std::string& certId) const {
    for (const auto& c : _certs) {
        if (c.certId == certId) return &c;
    }
    return nullptr;
}

const std::vector<CertificateRecord>& CertificateManager::allCertificates() const {
    return _certs;
}

size_t CertificateManager::activeCertCount() const {
    return static_cast<size_t>(
        std::count_if(_certs.begin(), _certs.end(),
                      [](const CertificateRecord& c) { return !c.revoked; }));
}

} // namespace nexus::enterprise::security
