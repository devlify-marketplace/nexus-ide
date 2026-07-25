#ifndef NEXUS_COMPILER_MANAGER_DEV_HPP
#define NEXUS_COMPILER_MANAGER_DEV_HPP

#include <string>
#include <vector>

namespace nexus::dev {

struct BuildResult {
    bool success;
    int exitCode;
    std::string output;
};

class CompilerManager {
public:
    explicit CompilerManager(std::string compilerPath = "clang++");

    BuildResult compileFile(const std::string& sourceFile, const std::string& outputFile, const std::vector<std::string>& flags = {});

private:
    std::string m_compilerPath;
};

} // namespace nexus::dev

#endif // NEXUS_COMPILER_MANAGER_DEV_HPP
