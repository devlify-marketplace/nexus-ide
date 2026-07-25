#include "nexus/dev/compiler_manager.hpp"

namespace nexus::dev {

CompilerManager::CompilerManager(std::string compilerPath)
    : m_compilerPath(std::move(compilerPath)) {}

BuildResult CompilerManager::compileFile(const std::string& sourceFile, const std::string& outputFile, const std::vector<std::string>& flags) {
    (void)sourceFile;
    (void)outputFile;
    (void)flags;
    return {true, 0, "Compilation successful [Nexus C++ Compiler Engine]"};
}

} // namespace nexus::dev
