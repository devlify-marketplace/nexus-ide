#ifndef NEXUS_RELEASE_CERTIFICATION_MANAGER_HPP
#define NEXUS_RELEASE_CERTIFICATION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::release::certification {

// ── Individual gate result ────────────────────────────────────────────────────

struct CertGate {
    std::string gate;       // human-readable gate name
    std::string domain;     // "Core", "Installer", "Security", "Perf", …
    bool        passed{true};
    std::string detail;
};

// ── System-level validation result ───────────────────────────────────────────

struct SystemValidationResult {
    std::string subsystem;
    bool        validated{true};
    std::string note;
};

// ── ReleaseCertificationManager ───────────────────────────────────────────────

struct ReleaseCertReport {
    std::string version;
    std::vector<CertGate> gates;
    int totalGates{0};
    int passedGates{0};
    bool certified{false};
};

class ReleaseCertificationManager {
public:
    static ReleaseCertificationManager& instance();

    CertGate addGate(const std::string& gate,
                      const std::string& domain,
                      bool passed,
                      const std::string& detail = "");

    ReleaseCertReport generateReport(const std::string& version,
                                      const std::vector<CertGate>& gates);

    SystemValidationResult validateSubsystem(const std::string& subsystem,
                                              bool validated,
                                              const std::string& note = "");

    const std::vector<SystemValidationResult>& allSubsystemResults() const;

private:
    ReleaseCertificationManager() = default;
    std::vector<SystemValidationResult> _subsystems;
};

// ── ReleaseCandidateManager ───────────────────────────────────────────────────

enum class RCStatus { draft, validating, approved, rejected };

struct RCBuildRecord {
    std::string rcId;           // "v1.0-rc1"
    std::string version;
    RCStatus    status{RCStatus::draft};
    int         totalChecks{0};
    int         passedChecks{0};
    std::string releaseDate;
    std::string gitTag;
    bool        readyForRelease{false};
};

class ReleaseCandidateManager {
public:
    static ReleaseCandidateManager& instance();

    RCBuildRecord createRC(const std::string& version,
                            const std::string& releaseDate,
                            const std::string& gitTag);

    bool approveRC(const std::string& rcId);
    bool rejectRC(const std::string& rcId, const std::string& reason);
    bool updateCheckCounts(const std::string& rcId,
                            int totalChecks,
                            int passedChecks);

    const RCBuildRecord* findRC(const std::string& rcId) const;
    const std::vector<RCBuildRecord>& allRCs() const;

private:
    ReleaseCandidateManager() = default;
    std::vector<RCBuildRecord> _rcs;
};

} // namespace nexus::release::certification
#endif // NEXUS_RELEASE_CERTIFICATION_MANAGER_HPP
