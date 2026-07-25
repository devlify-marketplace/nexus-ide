#include "nexus/compiler/compiler_platform.hpp"

namespace nexus::compiler {

CompilerManager& CompilerManager::instance() {
    static CompilerManager inst;
    return inst;
}

void CompilerManager::registerCompiler(const std::string& name, const std::string& path) {
    m_compilers[name] = CompilerInfo{name, "15.0.0", path, true};
}

bool CompilerManager::isCompilerAvailable(const std::string& name) const {
    return m_compilers.find(name) != m_compilers.end();
}

} // namespace nexus::compiler

namespace nexus::build {

BuildManager& BuildManager::instance() {
    static BuildManager inst;
    return inst;
}

bool BuildManager::executePipeline(const std::string& target, const std::string& action) {
    (void)target; (void)action;
    return true;
}

} // namespace nexus::build

namespace nexus::debugger {

DebuggerEngine& DebuggerEngine::instance() {
    static DebuggerEngine inst;
    return inst;
}

bool DebuggerEngine::launchTarget(const std::string& binaryPath) {
    (void)binaryPath;
    m_state = DebuggerState::Running;
    return true;
}

void DebuggerEngine::addBreakpoint(const std::string& file, std::size_t line) {
    (void)file; (void)line;
}

} // namespace nexus::debugger

namespace nexus::profiler {

ProfilerEngine& ProfilerEngine::instance() {
    static ProfilerEngine inst;
    return inst;
}

CPUProfileSample ProfilerEngine::captureSnapshot() {
    return CPUProfileSample{1.2, 1024 * 1024 * 64};
}

} // namespace nexus::profiler
