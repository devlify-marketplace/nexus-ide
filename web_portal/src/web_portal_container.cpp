#include "nexus/web_portal/web_portal_container.hpp"
#include <iostream>

namespace nexus::web_portal {

class WebPortalContainer::Impl {
public:
    Impl() = default;
};

WebPortalContainer::WebPortalContainer() : impl_(std::make_unique<Impl>()) {}
WebPortalContainer::~WebPortalContainer() = default;

WebPortalSession WebPortalContainer::bootInBrowser(const std::string& userAgent) {
    WebPortalSession s;
    s.sessionId = "web-sess-99";
    s.browserUserAgent = userAgent;
    s.wasmEngineActive = true;
    s.memoryAllocatedMb = 512;
    s.activeUrl = "https://ide.nexus.dev/session/web-sess-99";
    return s;
}

bool WebPortalContainer::executeWebContainerProcess(const std::string& sessionId, const std::string& command) {
    (void)sessionId;
    return !command.empty();
}

} // namespace nexus::web_portal
