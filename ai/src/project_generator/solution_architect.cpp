#include "nexus/ai/project_generator/solution_architect.hpp"

namespace nexus::ai {

SolutionArchitect& SolutionArchitect::instance() {
    static SolutionArchitect inst;
    return inst;
}

ArchitecturePlan SolutionArchitect::planArchitecture(const std::string& projectType,
                                                       const std::string& language,
                                                       const std::string& preferredStyle) {
    (void)projectType;
    (void)language;

    ArchitecturePlan plan;
    plan.architectureStyle = preferredStyle;

    if (preferredStyle == "CleanArchitecture") {
        plan.layers = {"Domain", "Application", "Infrastructure", "Presentation"};
        plan.modules = {"Entities", "UseCases", "Repositories", "Controllers", "Services"};
        plan.rationale = "Clean Architecture enforces strict dependency inversion — inner layers "
                         "have zero knowledge of outer layers, maximizing testability and maintainability.";
    } else if (preferredStyle == "Microservices") {
        plan.layers = {"API Gateway", "Service Mesh", "Domain Services", "Data Layer"};
        plan.modules = {"AuthService", "UserService", "NotificationService", "DataService"};
        plan.rationale = "Microservices enable independent deployment, technology diversity, and horizontal scaling.";
    } else if (preferredStyle == "CQRS") {
        plan.layers = {"Command Side", "Query Side", "Event Store", "Read Models"};
        plan.modules = {"CommandHandlers", "QueryHandlers", "EventBus", "Projections"};
        plan.rationale = "CQRS separates write and read models, optimizing each independently for throughput.";
    } else {
        plan.layers = {"Presentation", "Business", "Data"};
        plan.modules = {"Controllers", "Services", "Repositories"};
        plan.rationale = "Layered architecture provides a familiar, easy-to-navigate structure for teams.";
    }

    return plan;
}

} // namespace nexus::ai
