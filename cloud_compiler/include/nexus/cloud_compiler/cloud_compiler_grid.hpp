#ifndef NEXUS_CLOUD_COMPILER_GRID_HPP
#define NEXUS_CLOUD_COMPILER_GRID_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::cloud_compiler {

struct CompilerNode {
    std::string nodeId;
    std::string address;
    uint16_t port{8090};
    size_t activeJobs{0};
    double cpuLoad{0.1};
    bool isHealthy{true};
};

struct CompilationJob {
    std::string jobId;
    std::string targetLanguage; // "cpp", "rust", "go"
    std::vector<std::string> sourceFiles;
    std::string buildFlags;
};

struct CompilationJobResult {
    std::string jobId;
    std::string assignedNodeId;
    bool success{true};
    bool isCacheHit{false};
    double buildDurationMs{0.0};
    std::string binaryArtifactPath;
};

class CloudCompilerGrid {
public:
    CloudCompilerGrid();
    ~CloudCompilerGrid();

    void registerClusterNode(const CompilerNode& node);
    CompilationJobResult dispatchCompilationJob(const CompilationJob& job);
    
    bool isAstCached(const std::string& astHash) const;
    void storeAstCache(const std::string& astHash, const std::string& artifactPath);

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::cloud_compiler

#endif // NEXUS_CLOUD_COMPILER_GRID_HPP
