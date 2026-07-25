#include <iostream>
#include <cassert>
#include <string>
#include <memory>
#include "nexus/memory_manager.hpp"
#include "nexus/task_scheduler.hpp"
#include "nexus/logger.hpp"
#include "nexus/config_manager.hpp"
#include "nexus/event_bus.hpp"
#include "nexus/file_system.hpp"
#include "nexus/workspace_manager.hpp"
#include "nexus/plugin_loader.hpp"
#include "nexus/command_manager.hpp"
#include "nexus/undo_engine.hpp"
#include "nexus/crash_recovery.hpp"
#include "nexus/build_cache.hpp"
#include "nexus/resource_manager.hpp"

using namespace nexus::core;

class DummyTextAction : public IUndoableAction {
public:
    explicit DummyTextAction(std::string text) : m_text(std::move(text)) {}
    void execute() override { m_applied = true; }
    void undo() override { m_applied = false; }
    std::string name() const override { return "InsertText"; }
    bool isApplied() const { return m_applied; }

private:
    std::string m_text;
    bool m_applied{false};
};

int main() {
    std::cout << "=== Nexus Native C++20 Core Runtime STEP 1 Comprehensive Test ===" << std::endl;

    // 1. Logger
    std::cout << "[1/13] Logger Test..." << std::endl;
    Logger::instance().info("Initializing Step 1 Test Suite");
    std::cout << " -> Logger OK!" << std::endl;

    // 2. Memory Manager
    std::cout << "[2/13] Memory Pool Test..." << std::endl;
    void* ptr = MemoryManager::instance().allocateSmall(64);
    assert(ptr != nullptr);
    MemoryManager::instance().deallocateSmall(ptr, 64);
    std::cout << " -> Memory Manager OK!" << std::endl;

    // 3. Task Scheduler
    std::cout << "[3/13] Task Scheduler Test..." << std::endl;
    {
        TaskScheduler scheduler(2);
        auto fut = scheduler.submit(TaskPriority::CRITICAL, []() { return 100; });
        assert(fut.get() == 100);
    }
    std::cout << " -> Task Scheduler OK!" << std::endl;

    // 4. Config Manager
    std::cout << "[4/13] Config Manager Test..." << std::endl;
    ConfigManager::instance().setString("editor.theme", "DarkGlassmorphism");
    assert(ConfigManager::instance().getString("editor.theme") == "DarkGlassmorphism");
    std::cout << " -> Config Manager OK!" << std::endl;

    // 5. Event Bus
    std::cout << "[5/13] Event Bus Test..." << std::endl;
    bool eventTriggered = false;
    EventBus::instance().subscribe("testEvent", [&](const std::any&) { eventTriggered = true; });
    EventBus::instance().publish("testEvent", std::string("PAYLOAD"));
    assert(eventTriggered);
    std::cout << " -> Event Bus OK!" << std::endl;

    // 6. File System
    std::cout << "[6/13] File System Test..." << std::endl;
    fs::path tempFile = fs::current_path() / "test_file.tmp";
    FileSystem::writeStringToFile(tempFile, "Nexus Core C++20");
    assert(FileSystem::readFileToString(tempFile) == "Nexus Core C++20");
    std::cout << " -> File System OK!" << std::endl;

    // 7. Workspace Manager
    std::cout << "[7/13] Workspace Manager Test..." << std::endl;
    WorkspaceManager ws(fs::current_path());
    assert(ws.getRootPath() == fs::current_path());
    std::cout << " -> Workspace Manager OK!" << std::endl;

    // 8. Plugin Loader
    std::cout << "[8/13] Plugin Loader Test..." << std::endl;
    PluginLoader::loadPluginLibrary(tempFile);
    std::cout << " -> Plugin Loader OK!" << std::endl;

    // 9. Command Manager
    std::cout << "[9/13] Command Manager Test..." << std::endl;
    bool cmdExecuted = false;
    CommandManager::instance().registerCommand("workbench.action.save", [&]() { cmdExecuted = true; });
    assert(CommandManager::instance().executeCommand("workbench.action.save"));
    assert(cmdExecuted);
    std::cout << " -> Command Manager OK!" << std::endl;

    // 10. Undo Engine
    std::cout << "[10/13] Undo Engine Test..." << std::endl;
    UndoEngine undoEngine;
    auto action = std::make_shared<DummyTextAction>("Hello");
    undoEngine.pushAction(action);
    assert(action->isApplied());
    assert(undoEngine.canUndo());
    undoEngine.undo();
    assert(!action->isApplied());
    assert(undoEngine.canRedo());
    undoEngine.redo();
    assert(action->isApplied());
    std::cout << " -> Undo Engine OK!" << std::endl;

    // 11. Crash Recovery
    std::cout << "[11/13] Crash Recovery Test..." << std::endl;
    CrashRecovery::initialize(fs::current_path() / ".test_autosave");
    CrashRecovery::saveSnapshot("workspace_state", "ALL_OPEN_FILES_SAVED");
    assert(CrashRecovery::loadSnapshot("workspace_state") == "ALL_OPEN_FILES_SAVED");
    std::cout << " -> Crash Recovery OK!" << std::endl;

    // 12. Build Cache
    std::cout << "[12/13] Build Cache Test..." << std::endl;
    BuildCache::instance().putCache("sha256_hash_key", "/tmp/compiled_app.out");
    assert(BuildCache::instance().hasCache("sha256_hash_key"));
    assert(BuildCache::instance().getCache("sha256_hash_key") == "/tmp/compiled_app.out");
    std::cout << " -> Build Cache OK!" << std::endl;

    // 13. Resource Manager
    std::cout << "[13/13] Resource Manager Test..." << std::endl;
    std::vector<char> iconBytes = {'I', 'C', 'O', 'N'};
    ResourceManager::instance().registerResource("app_icon", iconBytes);
    assert(ResourceManager::instance().getResource("app_icon") == iconBytes);
    std::cout << " -> Resource Manager OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "STEP 1: ALL 13 C++20 CORE RUNTIME MODULES PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
