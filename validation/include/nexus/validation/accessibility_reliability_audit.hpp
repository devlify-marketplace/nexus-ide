#ifndef NEXUS_ACCESSIBILITY_RELIABILITY_AUDIT_HPP
#define NEXUS_ACCESSIBILITY_RELIABILITY_AUDIT_HPP

#include <string>
#include <vector>

namespace nexus::validation {

// ── AccessibilityManager ──────────────────────────────────────────────────────

enum class A11yFeature {
    keyboardNavigation, screenReaderSupport, highContrastTheme,
    scalableFonts, colorContrast, focusIndicators,
    voiceNavigationHooks, customProfiles,
};

struct A11yResult {
    A11yFeature feature;
    std::string label;
    bool        passed{true};
    std::string standard;   // "WCAG 2.1 AA", "ARIA", …
    std::string detail;
};

class AccessibilityManager {
public:
    static AccessibilityManager& instance();

    A11yResult validateFeature(A11yFeature feature,
                                const std::string& label,
                                bool passed,
                                const std::string& standard,
                                const std::string& detail = "");

    size_t passedCount()    const;
    bool   fullyCertified() const;
    const std::vector<A11yResult>& allResults() const;

private:
    AccessibilityManager() = default;
    std::vector<A11yResult> _results;
};

// ── ReliabilityManager ────────────────────────────────────────────────────────

enum class StressScenario {
    largeRepository, largeWorkspace, longRunningSession,
    pluginFailure, aiFailure, networkInterruption,
    cloudFailover, automaticRecovery,
};

struct ReliabilityResult {
    StressScenario scenario;
    std::string    label;
    bool           survived{true};
    bool           recoveredGracefully{true};
    double         recoveryTimeMs{0.0};
    std::string    detail;
};

class ReliabilityManager {
public:
    static ReliabilityManager& instance();

    ReliabilityResult runScenario(StressScenario scenario,
                                   const std::string& label,
                                   bool survived,
                                   bool recoveredGracefully,
                                   double recoveryTimeMs,
                                   const std::string& detail = "");

    size_t passedCount()    const;
    bool   fullyCertified() const;
    const std::vector<ReliabilityResult>& allResults() const;

private:
    ReliabilityManager() = default;
    std::vector<ReliabilityResult> _results;
};

// ── ReleaseAuditManager ───────────────────────────────────────────────────────

struct AuditGate {
    std::string domain;
    std::string description;
    bool        passed{true};
};

struct ReleaseAuditReport {
    std::string version;
    std::vector<AuditGate> gates;
    int  totalGates{0};
    int  passedGates{0};
    bool readyForGlobalDeployment{false};
};

class ReleaseAuditManager {
public:
    static ReleaseAuditManager& instance();

    AuditGate addGate(const std::string& domain,
                       const std::string& description,
                       bool passed);

    ReleaseAuditReport generateReport(const std::string& version,
                                       const std::vector<AuditGate>& gates);

    const std::vector<AuditGate>& allGates() const;

private:
    ReleaseAuditManager() = default;
    std::vector<AuditGate> _gates;
};

} // namespace nexus::validation
#endif // NEXUS_ACCESSIBILITY_RELIABILITY_AUDIT_HPP
