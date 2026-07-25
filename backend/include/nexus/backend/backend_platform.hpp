#ifndef NEXUS_BACKEND_PLATFORM_HPP
#define NEXUS_BACKEND_PLATFORM_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::backend {

struct QueryResult {
    std::vector<std::string> columns;
    std::vector<std::vector<std::string>> rows;
    std::size_t affectedRows;
};

class DatabaseExplorer {
public:
    static DatabaseExplorer& instance();
    bool connectDatabase(const std::string& dbType, const std::string& connectionString);
    QueryResult executeQuery(const std::string& sql);
private:
    DatabaseExplorer() = default;
};

class RESTAPIPlatform {
public:
    static RESTAPIPlatform& instance();
    std::string sendRequest(const std::string& method, const std::string& url, const std::string& body);
};

class GraphQLPlatform {
public:
    std::string executeGraphQLQuery(const std::string& endpoint, const std::string& query);
};

class gRPCStudio {
public:
    std::string invokeRPC(const std::string& service, const std::string& method, const std::string& jsonPayload);
};

class BackendProjectGenerator {
public:
    bool scaffoldProject(const std::string& framework, const std::string& targetPath);
};

} // namespace nexus::backend

#endif // NEXUS_BACKEND_PLATFORM_HPP
