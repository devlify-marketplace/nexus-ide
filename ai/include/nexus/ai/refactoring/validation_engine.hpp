#ifndef NEXUS_VALIDATION_ENGINE_HPP
#define NEXUS_VALIDATION_ENGINE_HPP

#include <string>

namespace nexus::ai {

struct ValidationResult {
    bool compilationValid{false};
    bool testsPass{false};
    bool publicApiUnchanged{false};
    bool binaryCompatible{false};
    std::string summary;
};

class ValidationEngine {
public:
    static ValidationEngine& instance();

    ValidationResult validateTransformation(const std::string& patchDiff);

private:
    ValidationEngine() = default;
};

} // namespace nexus::ai

#endif // NEXUS_VALIDATION_ENGINE_HPP
