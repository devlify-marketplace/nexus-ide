#include "nexus/cloud_compiler/cloud_compiler_grid.hpp"
#include <unordered_map>
#include <iostream>

namespace nexus::cloud_compiler {

class CloudCompilerGrid::Impl {
public:
    std::unordered_map<std::string, CompilerNode> clusterNodes_;
    std::unordered_map<std::string, std::string> astCache_;

    Impl() {
        CompilerNode n1{"node-us-east-01", "10.0.1.15", 8090, 2, 0.25, true};
        CompilerNode n2{"node-eu-west-01", "10.0.2.20", 8090, 0, 0.05, true};
        clusterNodes_[n1.nodeId] = n1;
        clusterNodes_[n2.nodeId] = n2;
    }
};

CloudCompilerGrid::CloudCompilerGrid() : impl_(std::make_unique<Impl>()) {}
CloudCompilerGrid::~CloudCompilerGrid() = default;

void CloudCompilerGrid::registerClusterNode(const CompilerNode& node) {
    impl_->clusterNodes_[node.nodeId] = node;
}

bool CloudCompilerGrid::isAstCached(const std::string& astHash) const {
    return impl_->astCache_.find(astHash) != impl_->astCache_.end();
}

void CloudCompilerGrid::storeAstCache(const std::string& astHash, const std::string& artifactPath) {
    impl_->astCache_[astHash] = artifactPath;
}

CompilationJobResult CloudCompilerGrid::dispatchCompilationJob(const CompilationJob& job) {
    CompilationJobResult res;
    res.jobId = job.jobId;

    std::string mockHash = "hash-" + job.targetLanguage + "-" + std::to_string(job.sourceFiles.size());

    if (isAstCached(mockHash)) {
        res.assignedNodeId = "cache-hit-local";
        res.isCacheHit = true;
        res.buildDurationMs = 0.4;
        res.binaryArtifactPath = impl_->astCache_[mockHash];
        res.success = true;
        return res;
    }

    res.assignedNodeId = "node-eu-west-01";
    res.isCacheHit = false;
    res.buildDurationMs = 12.5;
    res.binaryArtifactPath = "/tmp/build_out/" + job.jobId + ".bin";
    res.success = true;

    storeAstCache(mockHash, res.binaryArtifactPath);
    return res;
}

} // namespace nexus::cloud_compiler
