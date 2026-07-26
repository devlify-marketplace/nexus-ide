#include <iostream>
#include <cassert>
#include "nexus/ai/mcp/mcp_manager.hpp"
#include "nexus/ai/orchestrator/context_coordinator.hpp"
#include "nexus/ai/orchestrator/ai_orchestrator.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 157: AI Orchestration & MCP Test Suite ===" << std::endl;

    // 1. MCP Server Registration & Tool Invocation over STDIO/HTTP/Sockets
    std::cout << "[1/4] Testing Model Context Protocol (MCP) Server Connections..." << std::endl;
    MCPServerDescriptor mcp1{"mcp_git", "MCP Git Server", MCPTransport::STDIO, "stdio://git-mcp", false, {"git_status", "git_commit"}};
    MCPServerDescriptor mcp2{"mcp_db", "MCP PostgreSQL Server", MCPTransport::UNIX_SOCKET, "/tmp/mcp_db.sock", false, {"query_db"}};

    assert(MCPManager::instance().registerServer(mcp1));
    assert(MCPManager::instance().registerServer(mcp2));
    assert(MCPManager::instance().getActiveServers().size() == 2);

    std::string toolRes = MCPManager::instance().invokeToolOnServer("mcp_git", "git_status", "{}");
    assert(!toolRes.empty());
    std::cout << " -> MCP Server Registration & Transports OK!" << std::endl;

    // 2. ContextCoordinator
    std::cout << "[2/4] Testing Shared Workspace & Session Context Coordinator..." << std::endl;
    ContextCoordinator::instance().setSharedContext("active_file", "ai/src/ai_platform.cpp");
    ContextCoordinator::instance().setSharedContext("target_arch", "x86_64-linux");
    assert(ContextCoordinator::instance().getSharedContext("active_file") == "ai/src/ai_platform.cpp");
    assert(!ContextCoordinator::instance().getUnifiedPromptContext().empty());
    std::cout << " -> Shared Context Coordinator OK!" << std::endl;

    // 3. AIOrchestrator Consensus Execution
    std::cout << "[3/4] Testing Multi-Model Voting & Orchestrated Generation..." << std::endl;
    auto orchRes = AIOrchestrator::instance().executeOrchestratedTask("Refactor context coordinator for C++20 thread safety", {"ollama", "llama.cpp"});
    assert(!orchRes.finalOutput.empty());
    assert(orchRes.consensusScore > 0.9);
    std::cout << " -> AI Orchestrator Generation OK!" << std::endl;

    // 4. MCP Lifecycle Unregistration
    std::cout << "[4/4] Testing MCP Server Disconnection & Lifecycle Teardown..." << std::endl;
    assert(MCPManager::instance().unregisterServer("mcp_db"));
    assert(MCPManager::instance().getActiveServers().size() == 1);
    std::cout << " -> MCP Lifecycle & Teardown OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 157: AI ORCHESTRATION & MCP TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
