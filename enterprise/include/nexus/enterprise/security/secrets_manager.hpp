#ifndef NEXUS_SECRETS_MANAGER_HPP
#define NEXUS_SECRETS_MANAGER_HPP

#include <string>
#include <vector>
#include <optional>

namespace nexus::enterprise::security {

enum class SecretType {
    apiKey, accessToken, sshKey, tlsCertificate,
    envVariable, databaseCredential, encryptionKey,
};

struct Secret {
    std::string secretId;
    std::string name;
    SecretType  type;
    std::string encryptedValue;     // AES-256-GCM; never plaintext
    std::string orgId;
    unsigned int version{1};
    bool rotationPending{false};
    bool active{true};
};

struct CertificateRecord {
    std::string certId;
    std::string commonName;
    std::string orgId;
    std::string pemChain;           // PEM-encoded cert chain
    std::string notBefore;          // ISO 8601
    std::string notAfter;           // ISO 8601
    bool revoked{false};
    bool pinned{false};
};

class SecretsManager {
public:
    static SecretsManager& instance();

    Secret storeSecret(const std::string& name,
                        SecretType type,
                        const std::string& encryptedValue,
                        const std::string& orgId);

    std::optional<Secret> readSecret(const std::string& secretId,
                                      const std::string& actorId) const;

    Secret rotateSecret(const std::string& secretId,
                         const std::string& newEncryptedValue);

    bool deactivateSecret(const std::string& secretId);

    const std::vector<Secret>& allSecrets() const;
    size_t activeSecretCount() const;

private:
    SecretsManager() = default;
    std::vector<Secret> _secrets;
};

class CertificateManager {
public:
    static CertificateManager& instance();

    CertificateRecord issueCertificate(const std::string& commonName,
                                        const std::string& orgId,
                                        const std::string& notBefore,
                                        const std::string& notAfter);

    bool revokeCertificate(const std::string& certId);
    bool pinCertificate(const std::string& certId);
    bool renewCertificate(const std::string& certId,
                           const std::string& newNotAfter);

    const CertificateRecord* findCert(const std::string& certId) const;
    const std::vector<CertificateRecord>& allCertificates() const;
    size_t activeCertCount() const;

private:
    CertificateManager() = default;
    std::vector<CertificateRecord> _certs;
};

} // namespace nexus::enterprise::security

#endif // NEXUS_SECRETS_MANAGER_HPP
