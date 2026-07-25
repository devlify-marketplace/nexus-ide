#include <iostream>
#include <cassert>
#include "nexus/testing/testing_platform.hpp"

using namespace nexus::testing;

int main() {
    std::cout << "=== Nexus IDE Phase 18: Testing Platform & Release Engineering Test Suite ===" << std::endl;

    // 1. Unified Test Runner & Quality Assurance
    std::cout << "[1/4] Testing Unified Test Suite Runner..." << std::endl;
    auto rep = UnifiedTestRunner::instance().runTestSuite("all_subsystems");
    assert(rep.totalPassed == 1250);
    assert(rep.totalFailed == 0);
    assert(rep.codeCoveragePercent > 95.0);
    std::cout << " -> Unified Test Runner OK! (Coverage: " << rep.codeCoveragePercent << "%)" << std::endl;

    // 2. Crash Minidump Reporter
    std::cout << "[2/4] Testing Crash Minidump & Symbolication Capture..." << std::endl;
    std::string dump = CrashReporter::instance().captureMinidump("SIGSEGV memory access fault");
    assert(!dump.empty());
    assert(CrashReporter::instance().getQueuedCrashCount() == 1);
    std::cout << " -> Crash Reporter OK!" << std::endl;

    // 3. Multi-Platform Packaging Platform
    std::cout << "[3/4] Testing Packaging Bundler (AppImage, Flatpak, DEB, MSIX, DMG)..." << std::endl;
    PackagingGenerator pkg;
    assert(pkg.generatePackage("AppImage", "./dist"));
    assert(pkg.generatePackage("MSIX", "./dist"));
    assert(pkg.generatePackage("DMG", "./dist"));
    std::cout << " -> Packaging Generator OK!" << std::endl;

    // 4. Release Manager
    std::cout << "[4/4] Testing Release Candidate & Release Notes Generator..." << std::endl;
    ReleaseManager rel;
    std::string rcTag = rel.createReleaseCandidate("v1.0.0");
    assert(rcTag.find("RC1") != std::string::npos);
    std::string notes = rel.generateReleaseNotes("v1.0.0");
    assert(!notes.empty());
    std::cout << " -> Release Manager OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 18: TESTING & RELEASE PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
