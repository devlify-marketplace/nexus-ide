#include "nexus/ai/scanners/secret_scanner.hpp"

namespace nexus::ai {

SecretScanner& SecretScanner::instance() {
    static SecretScanner inst;
    return inst;
}

std::vector<SecretFinding> SecretScanner::scanForSecrets(const std::string& workspacePath) {
    (void)workspacePath;
    return {
        {"API_KEY", "sk_live_********************", "config/secrets.json", 12},
        {"PRIVATE_KEY", "-----BEGIN RSA PRIVATE KEY----- ****", "certs/server.key", 1}
    };
}

} // namespace nexus::ai
