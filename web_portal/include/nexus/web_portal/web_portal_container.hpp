#ifndef NEXUS_WEB_PORTAL_CONTAINER_HPP
#define NEXUS_WEB_PORTAL_CONTAINER_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::web_portal {

struct WebPortalSession {
    std::string sessionId;
    std::string browserUserAgent;
    bool wasmEngineActive{true};
    size_t memoryAllocatedMb{256};
    std::string activeUrl;
};

class WebPortalContainer {
public:
    WebPortalContainer();
    ~WebPortalContainer();

    WebPortalSession bootInBrowser(const std::string& userAgent);
    bool executeWebContainerProcess(const std::string& sessionId, const std::string& command);

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::web_portal

#endif // NEXUS_WEB_PORTAL_CONTAINER_HPP
