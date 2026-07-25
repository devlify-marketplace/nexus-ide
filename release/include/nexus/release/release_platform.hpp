#ifndef NEXUS_RELEASE_PLATFORM_HPP
#define NEXUS_RELEASE_PLATFORM_HPP

#include <string>
#include <vector>

namespace nexus::release {

struct ProductionStatus {
    bool allSubsystemsIntegrated;
    bool apisFrozen;
    bool securityScanPassed;
    bool performanceTargetAchieved;
    std::string versionTag;
};

class IDEEngineIntegrator {
public:
    static IDEEngineIntegrator& instance();
    ProductionStatus validateProductionStatus();
    [[nodiscard]] std::size_t getIntegratedPhaseCount() const { return 20; }
private:
    IDEEngineIntegrator() = default;
};

class MigrationPlatform {
public:
    bool importVSCodeSettings(const std::string& vscodeConfigPath);
    bool importJetBrainsSettings(const std::string& jbConfigPath);
};

class ProductionInstallerBundler {
public:
    std::vector<std::string> generateAllProductionInstallers(const std::string& outputDir);
};

class LaunchManager {
public:
    static LaunchManager& instance();
    std::string generateProductionReleaseReport();
    [[nodiscard]] std::string getRecommendedGitTag() const { return "v1.0.0"; }
};

} // namespace nexus::release

#endif // NEXUS_RELEASE_PLATFORM_HPP
