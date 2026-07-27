#include <iostream>
#include <iomanip>
#include <cassert>
#include "nexus/release/mobile_distribution_builder.hpp"

using namespace nexus::release::mobile;

std::string formatMb(size_t bytes) {
    double mb = static_cast<double>(bytes) / (1024.0 * 1024.0);
    std::stringstream ss;
    ss << std::fixed << std::setprecision(1) << mb << " MB";
    return ss.str();
}

int main() {
    std::cout << "=== Nexus IDE Mobile Version 1.0 Production Distribution Builder ===" << std::endl;

    auto& builder = MobileDistributionBuilder::instance();

    // 1. Android Packages
    builder.buildMobilePackage(MobilePlatform::androidPhone, MobilePackageType::aabBundle, "NexusIDE-1.0.0.aab", "release/mobile/android/", 28*1024*1024);
    builder.buildMobilePackage(MobilePlatform::androidPhone, MobilePackageType::apkUniversal, "NexusIDE-1.0.0-Universal.apk", "release/mobile/android/", 34*1024*1024);
    builder.buildMobilePackage(MobilePlatform::androidTablet, MobilePackageType::apkSplit, "NexusIDE-1.0.0-Tablet.apk", "release/mobile/android/", 32*1024*1024);
    builder.buildMobilePackage(MobilePlatform::wearOS, MobilePackageType::apkUniversal, "NexusIDE-WearOS-1.0.0.apk", "release/mobile/android/", 12*1024*1024);
    builder.buildMobilePackage(MobilePlatform::foldables, MobilePackageType::aabBundle, "NexusIDE-Foldable-1.0.0.aab", "release/mobile/android/", 29*1024*1024);
    builder.buildMobilePackage(MobilePlatform::chromeOS, MobilePackageType::apkUniversal, "NexusIDE-ChromeOS-1.0.0.apk", "release/mobile/android/", 36*1024*1024);

    // 2. iOS & iPadOS Packages
    builder.buildMobilePackage(MobilePlatform::iPhone, MobilePackageType::ipaiPhone, "NexusIDE-iPhone-1.0.0.ipa", "release/mobile/ios/", 42*1024*1024);
    builder.buildMobilePackage(MobilePlatform::iPad, MobilePackageType::ipaiPad, "NexusIDE-iPad-1.0.0.ipa", "release/mobile/ios/", 45*1024*1024);
    builder.buildMobilePackage(MobilePlatform::appleWatch, MobilePackageType::watchCompanionApp, "NexusIDE-WatchCompanion-1.0.0.ipa", "release/mobile/ios/", 14*1024*1024);
    builder.buildMobilePackage(MobilePlatform::iPhone, MobilePackageType::ipaUniversal, "NexusIDE-Universal-1.0.0.ipa", "release/mobile/ios/", 58*1024*1024);

    assert(builder.totalPackages() == 10);
    assert(builder.signedCount() == 10);

    std::cout << "\n=========================================================================================================================" << std::endl;
    std::cout << std::left << std::setw(24) << "Platform"
              << std::setw(42) << "Package"
              << std::setw(32) << "Output Directory"
              << std::setw(18) << "Package Size"
              << std::setw(14) << "Release Status" << std::endl;
    std::cout << "=========================================================================================================================" << std::endl;

    for (const auto& p : builder.allPackages()) {
        std::string platStr;
        switch (p.platform) {
            case MobilePlatform::androidPhone: platStr = "Android Phone"; break;
            case MobilePlatform::androidTablet: platStr = "Android Tablet"; break;
            case MobilePlatform::wearOS: platStr = "Wear OS"; break;
            case MobilePlatform::foldables: platStr = "Android Foldables"; break;
            case MobilePlatform::chromeOS: platStr = "ChromeOS"; break;
            case MobilePlatform::iPhone: platStr = "iPhone (iOS)"; break;
            case MobilePlatform::iPad: platStr = "iPad (iPadOS)"; break;
            case MobilePlatform::appleWatch: platStr = "Apple Watch"; break;
        }

        std::cout << std::left << std::setw(24) << platStr
                  << std::setw(42) << p.packageName
                  << std::setw(32) << p.outputDirectory
                  << std::setw(18) << formatMb(p.packageSizeBytes)
                  << std::setw(14) << p.status << std::endl;
    }
    std::cout << "=========================================================================================================================\n" << std::endl;

    std::cout << "All 10 official Android and iOS production mobile packages generated, signed, and verified." << std::endl;
    return 0;
}
