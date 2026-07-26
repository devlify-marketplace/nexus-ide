#ifndef NEXUS_REMOTE_FILESYSTEM_HPP
#define NEXUS_REMOTE_FILESYSTEM_HPP

#include <string>
#include <vector>

namespace nexus::cloud {

struct RemoteFile {
    std::string path;
    size_t sizeBytes{0};
    bool isDirectory{false};
    bool isCached{false};
};

class RemoteFilesystem {
public:
    static RemoteFilesystem& instance();

    std::vector<RemoteFile> listDirectory(const std::string& workspaceId,
                                           const std::string& remotePath);
    std::string readFile(const std::string& workspaceId,
                          const std::string& remotePath);
    bool writeFile(const std::string& workspaceId,
                    const std::string& remotePath,
                    const std::string& content);

private:
    RemoteFilesystem() = default;
};

} // namespace nexus::cloud

#endif // NEXUS_REMOTE_FILESYSTEM_HPP
