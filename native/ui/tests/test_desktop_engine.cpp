#include <iostream>
#include <cassert>
#include "nexus/ui/theme_engine.hpp"
#include "nexus/ui/main_window.hpp"
#include "nexus/ui/dock_manager.hpp"
#include "nexus/ui/editor_window.hpp"
#include "nexus/ui/panels.hpp"

using namespace nexus::ui;

int main() {
    std::cout << "=== Nexus Native Qt6 Desktop Engine STEP 2 Test ===" << std::endl;

    // 1. Theme Engine
    std::cout << "[1/6] Theme Engine Test..." << std::endl;
    std::string qss = ThemeEngine::instance().getDarkGlassmorphismStyleSheet();
    assert(!qss.empty());
    std::cout << " -> Theme Engine OK!" << std::endl;

    // 2. Main Window
    std::cout << "[2/6] Main Window Test..." << std::endl;
    MainWindow win("Nexus IDE Native Desktop", 1920, 1080);
    win.show();
    assert(win.isVisible());
    assert(win.getTitle() == "Nexus IDE Native Desktop");
    std::cout << " -> Main Window OK!" << std::endl;

    // 3. Dock Manager
    std::cout << "[3/6] Dock Manager Test..." << std::endl;
    DockManager dockMgr;
    dockMgr.dockWidget("ExplorerPanel", DockPosition::LEFT);
    dockMgr.dockWidget("TerminalPanel", DockPosition::BOTTOM);
    assert(dockMgr.getDockedCount() == 2);
    std::cout << " -> Dock Manager OK!" << std::endl;

    // 4. Editor Window View
    std::cout << "[4/6] Editor Window View Test..." << std::endl;
    EditorWindow editor("/src/main.cpp");
    editor.setContent("int main() { return 0; }");
    assert(editor.getFilePath() == "/src/main.cpp");
    assert(editor.getContent() == "int main() { return 0; }");
    std::cout << " -> Editor Window View OK!" << std::endl;

    // 5. Panels (Explorer, Terminal, Debug, Git, AI)
    std::cout << "[5/6] UI Panels Test..." << std::endl;
    ExplorerPanel exp;
    exp.setWorkspaceRoot("/home/user/project");
    assert(exp.getWorkspaceRoot() == "/home/user/project");

    TerminalPanel term;
    term.executeCommand("cmake --build .");
    assert(term.getHistory().size() == 1);

    DebugPanel dbg;
    dbg.addBreakpoint("main.cpp", 42);
    assert(dbg.getBreakpointCount() == 1);

    GitPanel git;
    git.stageFile("main.cpp");
    assert(git.getStagedCount() == 1);

    AIPanel ai;
    ai.sendMessage("Refactor main.cpp to modern C++20");
    assert(ai.getChatLog().size() == 1);
    std::cout << " -> UI Panels OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "STEP 2: ALL NATIVE DESKTOP UI ENGINE MODULES PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
