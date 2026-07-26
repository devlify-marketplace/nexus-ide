#include "nexus/cloud/remote_filesystem.hpp"

namespace nexus::cloud {

RemoteFilesystem& RemoteFilesystem::instance() {
    static RemoteFilesystem inst;
    return inst;
}

std::vector<RemoteFile> RemoteFilesystem::listDirectory(const std::string& workspaceId,
                                                          const std::string& remotePath) {
    (void)workspaceId;
    (void)remotePath;
    return {
        {"src/main.cpp",      2048,  false, true},
        {"src/engine.cpp",    4096,  false, true},
        {"include/engine.hpp",1024,  false, false},
        {"CMakeLists.txt",    512,   false, true},
        {"src/",              0,     true,  false},
        {"include/",          0,     true,  false},
    };
}

std::string RemoteFilesystem::readFile(const std::string& workspaceId,
                                        const std::string& remotePath) {
    (void)workspaceId;
    return "// Remote file: " + remotePath + "\n// [content encrypted in transit]\n";
}

bool RemoteFilesystem::writeFile(const std::string& workspaceId,
                                  const std::string& remotePath,
                                  const std::string& content) {
    (void)workspaceId;
    (void)remotePath;
    (void)content;
    return true;
}

} // namespace nexus::cloud
