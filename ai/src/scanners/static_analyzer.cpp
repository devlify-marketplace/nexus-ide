#include "nexus/ai/scanners/static_analyzer.hpp"

namespace nexus::ai {

StaticAnalyzer& StaticAnalyzer::instance() {
    static StaticAnalyzer inst;
    return inst;
}

std::vector<VulnerabilityFinding> StaticAnalyzer::scanCodebase(const std::string& workspacePath) {
    (void)workspacePath;
    return {
        {"CPP-SAST-001", "HIGH", "Use of unsafe function strcpy() prone to buffer overflow", "src/legacy.cpp", 42, "Replace with strncpy_s or std::string"},
        {"SQL-SAST-002", "CRITICAL", "Unsanitized string concatenation in SQL query", "src/db.cpp", 108, "Use prepared statements or parameterized queries"}
    };
}

} // namespace nexus::ai
