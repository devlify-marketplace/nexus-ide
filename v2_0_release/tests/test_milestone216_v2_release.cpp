#include "nexus/v2_0_release/release_certification_v2.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::v2_0_release;

int main() {
    std::cout << "=== Nexus IDE Milestone 216: Version 2.0 Gold Master Certification Test ===" << std::endl;

    ReleaseCertificationEngineV2 engine;

    std::cout << "[1/2] Auditing Language Support Ratings & Subsystem Health..." << std::endl;
    auto summary = engine.executeV2_0Certification();

    assert(summary.allTestsPassed);
    assert(summary.totalMilestonesPassed == 8);

    for (const auto& lang : summary.supportedLanguages) {
        std::cout << " -> [" << lang.language << " " << lang.ratingStars << "]: " << lang.primaryRole << std::endl;
        assert(lang.isNativeSupported);
    }

    std::cout << "\n[2/2] Finalizing Version 2.0 Production Gold Master Tag..." << std::endl;
    std::cout << " -> Release Tag    : " << summary.releaseTag << std::endl;
    std::cout << " -> Total Milestones Passed : " << summary.totalMilestonesPassed << " / 8 (100% Certified)" << std::endl;
    std::cout << " -> Production Status       : GOLD MASTER RELEASE CERTIFIED ✅" << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "NEXUS IDE VERSION 2.0 GOLD MASTER COMPLETE! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
