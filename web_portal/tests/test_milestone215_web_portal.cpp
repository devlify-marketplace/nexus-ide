#include "nexus/web_portal/web_portal_container.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::web_portal;

int main() {
    std::cout << "=== Nexus IDE Milestone 215: Cloud IDE WebAssembly Browser Portal Test ===" << std::endl;

    WebPortalContainer portal;

    std::cout << "[1/2] Bootstrapping WebAssembly IDE Core inside Browser Sandbox..." << std::endl;
    auto session = portal.bootInBrowser("Mozilla/5.0 (X11; Linux x86_64)");
    assert(session.wasmEngineActive);
    std::cout << " -> Web Session ID : " << session.sessionId << std::endl;
    std::cout << " -> Portal Active  : " << session.activeUrl << std::endl;
    std::cout << " -> Allocated RAM  : " << session.memoryAllocatedMb << " MB WebAssembly Buffer" << std::endl;

    std::cout << "\n[2/2] Executing WebContainer Process in Client Browser..." << std::endl;
    bool executed = portal.executeWebContainerProcess(session.sessionId, "npm run dev");
    assert(executed);
    std::cout << " -> WebContainer Process Execution: SUCCESS ✅" << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 215: WEB PORTAL CONTAINER PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
