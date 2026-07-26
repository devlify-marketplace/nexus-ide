#ifndef NEXUS_DIAGRAM_GENERATOR_HPP
#define NEXUS_DIAGRAM_GENERATOR_HPP

#include <string>

namespace nexus::ai {

enum class DiagramKind {
    CLASS_DIAGRAM,
    SEQUENCE_DIAGRAM,
    COMPONENT_DIAGRAM,
    DEPENDENCY_GRAPH
};

struct GeneratedDiagram {
    DiagramKind kind;
    std::string mermaidSource; // Mermaid.js compatible diagram syntax
    std::string title;
};

class DiagramGenerator {
public:
    static DiagramGenerator& instance();

    GeneratedDiagram generateDiagram(DiagramKind kind, const std::string& targetModule);

private:
    DiagramGenerator() = default;
};

} // namespace nexus::ai

#endif // NEXUS_DIAGRAM_GENERATOR_HPP
