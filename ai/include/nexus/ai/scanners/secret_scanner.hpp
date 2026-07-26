#ifndef NEXUS_SECRET_SCANNER_HPP
#define NEXUS_SECRET_SCANNER_HPP

#include <string>
#include <vector>

namespace nexus::ai {

struct SecretFinding {
    std::string secretType; // "API_KEY", "PRIVATE_KEY", "PASSWORD"
    std::string maskedValue; // "sk_live_****"
    std::string filePath;
    size_t lineNumber{0};
};

class SecretScanner {
public:
    static SecretScanner& instance();

    std::vector<SecretFinding> scanForSecrets(const std::string& workspacePath);

private:
    SecretScanner() = default;
};

} // namespace nexus::ai

#endif // NEXUS_SECRET_SCANNER_HPP
