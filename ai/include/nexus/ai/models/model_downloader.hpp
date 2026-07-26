#ifndef NEXUS_MODEL_DOWNLOADER_HPP
#define NEXUS_MODEL_DOWNLOADER_HPP

#include <string>
#include <functional>
#include <future>

namespace nexus::ai {

using DownloadProgressCallback = std::function<void(uint64_t downloadedBytes, uint64_t totalBytes)>;

struct DownloadTask {
    std::string modelId;
    std::string url;
    std::string targetPath;
    std::string sha256;
    bool isCompleted{false};
};

class ModelDownloader {
public:
    static ModelDownloader& instance();

    std::future<bool> downloadModelAsync(const std::string& modelId, const std::string& url, const std::string& targetPath, DownloadProgressCallback onProgress);
    bool cancelDownload(const std::string& modelId);

private:
    ModelDownloader() = default;
};

} // namespace nexus::ai

#endif // NEXUS_MODEL_DOWNLOADER_HPP
