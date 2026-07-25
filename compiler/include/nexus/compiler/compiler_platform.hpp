#ifndef NEXUS_COMPILER_PLATFORM_HPP
#define NEXUS_COMPILER_PLATFORM_HPP

#include <string>
#include <vector>
#include <unordered_map>
#include <cstdint>

namespace nexus::compiler {

struct CompilerInfo {
    std::string name;
    std::string version;
    std::string path;
    bool isAvailable;
};

class CompilerManager {
public:
    static CompilerManager& instance();
    void registerCompiler(const std::string& name, const std::string& path);
    [[nodiscard]] bool isCompilerAvailable(const std::string& name) const;
    [[nodiscard]] std::size_t getRegisteredCompilerCount() const { return m_compilers.size(); }
private:
    CompilerManager() = default;
    std::unordered_map<std::string, CompilerInfo> m_compilers;
};

} // namespace nexus::compiler

namespace nexus::build {

class BuildManager {
public:
    static BuildManager& instance();
    bool executePipeline(const std::string& target, const std::string& action);
};

} // namespace nexus::build

namespace nexus::debugger {

enum class DebuggerState { Idle, Running, Paused, Stopped };

class DebuggerEngine {
public:
    static DebuggerEngine& instance();
    bool launchTarget(const std::string& binaryPath);
    void addBreakpoint(const std::string& file, std::size_t line);
    [[nodiscard]] DebuggerState getState() const { return m_state; }
private:
    DebuggerEngine() = default;
    DebuggerState m_state{DebuggerState::Idle};
};

} // namespace nexus::debugger

namespace nexus::profiler {

struct CPUProfileSample {
    double cpuPercentage;
    uint64_t memoryUsageBytes;
};

class ProfilerEngine {
public:
    static ProfilerEngine& instance();
    CPUProfileSample captureSnapshot();
};

} // namespace nexus::profiler

#endif // NEXUS_COMPILER_PLATFORM_HPP
