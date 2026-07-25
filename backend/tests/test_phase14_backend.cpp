#include <iostream>
#include <cassert>
#include "nexus/backend/backend_platform.hpp"

using namespace nexus::backend;

int main() {
    std::cout << "=== Nexus IDE Phase 14: Database Platform & API Engineering Test Suite ===" << std::endl;

    // 1. Database Connection & SQL Explorer
    std::cout << "[1/5] Testing Database Connection & SQL Query Explorer..." << std::endl;
    assert(DatabaseExplorer::instance().connectDatabase("postgresql", "postgres://localhost:5432/nexus_db"));
    auto res = DatabaseExplorer::instance().executeQuery("SELECT * FROM users;");
    assert(res.affectedRows == 2);
    assert(res.columns[0] == "id");
    std::cout << " -> Database Explorer OK!" << std::endl;

    // 2. REST API Testing Platform
    std::cout << "[2/5] Testing REST API Client & Request Builder..." << std::endl;
    std::string resp = RESTAPIPlatform::instance().sendRequest("POST", "https://api.nexus.dev/v1/users", "{}");
    assert(resp.find("200") != std::string::npos);
    std::cout << " -> REST API Platform OK!" << std::endl;

    // 3. GraphQL Query & Mutation Studio
    std::cout << "[3/5] Testing GraphQL Query Studio..." << std::endl;
    GraphQLPlatform gql;
    std::string gqlRes = gql.executeGraphQLQuery("https://api.nexus.dev/graphql", "{ user { name } }");
    assert(gqlRes.find("Nexus Dev") != std::string::npos);
    std::cout << " -> GraphQL Platform OK!" << std::endl;

    // 4. gRPC Protocol Buffer Studio
    std::cout << "[4/5] Testing gRPC Invocation Studio..." << std::endl;
    gRPCStudio grpc;
    std::string rpcRes = grpc.invokeRPC("UserService", "GetUser", "{\"id\": 1}");
    assert(rpcRes.find("RPC_SUCCESS") != std::string::npos);
    std::cout << " -> gRPC Studio OK!" << std::endl;

    // 5. Backend Scaffold Project Generator
    std::cout << "[5/5] Testing Backend Framework Scaffold Generator..." << std::endl;
    BackendProjectGenerator gen;
    assert(gen.scaffoldProject("NestJS", "./my-backend"));
    std::cout << " -> Backend Project Generator OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 14: DATABASE & API PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
