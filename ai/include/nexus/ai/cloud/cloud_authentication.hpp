#ifndef NEXUS_CLOUD_AUTHENTICATION_HPP
#define NEXUS_CLOUD_AUTHENTICATION_HPP

#include <string>

namespace nexus::ai {

enum class AuthMethod {
    API_KEY,
    OAUTH2,
    BEARER_TOKEN,
    ENTERPRISE_SSO
};

struct CloudCredential {
    std::string providerId;
    AuthMethod method{AuthMethod::API_KEY};
    std::string encryptedToken; // stored encrypted, never plaintext
    bool isValid{false};
};

class CloudAuthentication {
public:
    static CloudAuthentication& instance();

    CloudCredential authenticate(const std::string& providerId,
                                  AuthMethod method,
                                  const std::string& rawToken);
    bool validateCredential(const CloudCredential& credential);
    bool revokeCredential(const std::string& providerId);

private:
    CloudAuthentication() = default;

    std::string encryptToken(const std::string& raw);
};

} // namespace nexus::ai

#endif // NEXUS_CLOUD_AUTHENTICATION_HPP
