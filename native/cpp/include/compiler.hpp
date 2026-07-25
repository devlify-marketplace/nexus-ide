/**
 * @nexus/native — Compiler Services (C++)
 *
 * Header definitions for C++ compile requests, build dependency graphs,
 * and compiler static analysis diagnostics.
 */

#pragma once

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus {

struct Diagnostic {
    std::string filePath;
    int line;
    int column;
    std::string severity; // "info" | "warning" | "error"
    std::string message;
};

struct BuildNode {
    std::string id;
    std::string label;
    std::vector<std::string> dependencies;
    bool outOfDate;
};

class CompilerService {
public:
    CompilerService();
    ~CompilerService();

    // Spawn validation / compile request
    bool triggerCompile(const std::string& buildCommand, std::string& outStdout, std::string& outStderr);

    // Diagnostics extraction simulation
    std::vector<Diagnostic> runStaticAnalysis(const std::string& filePath, const std::string& compilerType);

    // Build Graph generation
    std::unordered_map<std::string, BuildNode> generateBuildGraph(const std::string& projectRoot);
};

} // namespace nexus
