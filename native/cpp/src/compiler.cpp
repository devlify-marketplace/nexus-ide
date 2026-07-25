/**
 * @nexus/native — Compiler Services (C++)
 *
 * Implements compilation execution wrappers, diagnostics processing,
 * and compiler dependency mapping.
 */

#include "compiler.hpp"
#include <iostream>
#include <sstream>

namespace nexus {

CompilerService::CompilerService() {}
CompilerService::~CompilerService() {}

bool CompilerService::triggerCompile(const std::string& buildCommand, std::string& outStdout, std::string& outStderr) {
    // Simulate compilation command execution
    if (buildCommand.empty()) {
        outStderr = "Error: Build command cannot be empty\n";
        return false;
    }

    if (buildCommand.find("error") != std::string::npos) {
        outStdout = "Compiling 4 files...\n";
        outStderr = "src/main.cpp:15:10: error: 'x' was not declared in this scope\n";
        return false;
    }

    outStdout = "Compiling 12 files...\nLinking target output...\nBuild success.\n";
    outStderr = "";
    return true;
}

std::vector<Diagnostic> CompilerService::runStaticAnalysis(const std::string& filePath, const std::string& compilerType) {
    std::vector<Diagnostic> diagnostics;

    // Simulate diagnostic messages from GCC/Clang/MSVC tools
    if (filePath.find("main.cpp") != std::string::npos) {
        diagnostics.push_back({
            filePath,
            12,
            5,
            "warning",
            "Unused variable 'index' [-Wunused-variable]"
        });
        diagnostics.push_back({
            filePath,
            24,
            8,
            "error",
            "Use of undeclared identifier 'nullptr_t'"
        });
    } else if (filePath.find("util.cpp") != std::string::npos) {
        diagnostics.push_back({
            filePath,
            5,
            1,
            "info",
            "Function 'printDetails' is inline optimized"
        });
    }

    return diagnostics;
}

std::unordered_map<std::string, BuildNode> CompilerService::generateBuildGraph(const std::string& projectRoot) {
    std::unordered_map<std::string, BuildNode> graph;

    // Simulate build graph compilation steps
    graph["src/main.cpp"] = { "src/main.cpp", "Source main", {}, false };
    graph["src/util.cpp"] = { "src/util.cpp", "Source util", {}, false };
    graph["include/util.hpp"] = { "include/util.hpp", "Header util", {}, false };
    
    graph["build/util.o"] = {
        "build/util.o",
        "Object util",
        { "src/util.cpp", "include/util.hpp" },
        false
    };
    graph["build/main.o"] = {
        "build/main.o",
        "Object main",
        { "src/main.cpp", "include/util.hpp" },
        false
    };
    graph["build/app.exe"] = {
        "build/app.exe",
        "Executable app",
        { "build/main.o", "build/util.o" },
        false
    };

    return graph;
}

} // namespace nexus
