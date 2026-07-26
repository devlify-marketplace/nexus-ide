#include "nexus/ai/documentation/diagram_generator.hpp"

namespace nexus::ai {

DiagramGenerator& DiagramGenerator::instance() {
    static DiagramGenerator inst;
    return inst;
}

GeneratedDiagram DiagramGenerator::generateDiagram(DiagramKind kind, const std::string& targetModule) {
    GeneratedDiagram diagram;
    diagram.kind = kind;

    switch (kind) {
    case DiagramKind::CLASS_DIAGRAM:
        diagram.title = "Class Diagram — " + targetModule;
        diagram.mermaidSource =
            "classDiagram\n"
            "  class AIRuntimeManager {\n"
            "    +initialize() bool\n"
            "    +shutdown() bool\n"
            "    +generate(request) string\n"
            "  }\n"
            "  class AIProvider {\n"
            "    <<interface>>\n"
            "    +initialize() bool\n"
            "    +generate(request) string\n"
            "  }\n"
            "  AIRuntimeManager --> AIProvider";
        break;
    case DiagramKind::DEPENDENCY_GRAPH:
        diagram.title = "Dependency Graph — " + targetModule;
        diagram.mermaidSource =
            "graph TD\n"
            "  A[AIOrchestrator] --> B[InferenceRouter]\n"
            "  B --> C[OllamaProvider]\n"
            "  B --> D[LlamaCppProvider]\n"
            "  A --> E[ContextCoordinator]\n"
            "  A --> F[MCPManager]";
        break;
    default:
        diagram.title = "Component Diagram — " + targetModule;
        diagram.mermaidSource =
            "graph LR\n"
            "  Editor --> CommandCenter\n"
            "  CommandCenter --> AIOrchestrator\n"
            "  AIOrchestrator --> MCPManager";
        break;
    }
    return diagram;
}

} // namespace nexus::ai
