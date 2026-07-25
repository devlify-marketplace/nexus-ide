#include <iostream>
#include <cassert>
#include "nexus/ui/main_window.hpp"

using namespace nexus::ui;

int main() {
    std::cout << "=== Nexus IDE Phase 2: Native Qt6 Desktop Platform Test Suite ===" << std::endl;

    // 1. Theme Engine
    std::cout << "[1/5] Testing Theme Engine QSS Stylesheet Generator..." << std::endl;
    std::string style = ThemeEngine::instance().getStyleSheet();
    assert(!style.empty());
    std::cout << " -> Theme Engine OK!" << std::endl;

    // 2. Main Window Bootstrap
    std::cout << "[2/5] Testing Main Window Bootstrap & Lifecycle..." << std::endl;
    MainWindow win("Nexus IDE Native Desktop", 1920, 1080);
    win.initializeBootstrap();
    assert(win.isInitialized());
    std::cout << " -> Main Window Bootstrap OK!" << std::endl;

    // 3. Activity Bar & Status Bar
    std::cout << "[3/5] Testing Activity Bar & Status Bar..." << std::endl;
    ActivityBar bar;
    bar.setActiveIcon("Git");
    assert(bar.getActiveIcon() == "Git");

    StatusBar status;
    status.updateGitBranch("feature/phase2-qt6");
    assert(status.getGitBranch() == "feature/phase2-qt6");
    std::cout << " -> Navigation Controls OK!" << std::endl;

    // 4. Command Palette
    std::cout << "[4/5] Testing Command Palette Quick Open..." << std::endl;
    CommandPalette palette;
    palette.executeQuickOpen("main.cpp");
    assert(palette.getLastQuery() == "main.cpp");
    std::cout << " -> Command Palette OK!" << std::endl;

    // 5. Notification Center
    std::cout << "[5/5] Testing Notification Center Toast Log..." << std::endl;
    NotificationCenter notif;
    notif.postNotification("Phase 2 Desktop Engine Active");
    assert(notif.count() == 1);
    std::cout << " -> Notification Center OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 2: NATIVE QT6 DESKTOP PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
