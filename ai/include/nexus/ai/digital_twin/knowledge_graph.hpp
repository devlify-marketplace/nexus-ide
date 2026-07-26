#ifndef NEXUS_KNOWLEDGE_GRAPH_HPP
#define NEXUS_KNOWLEDGE_GRAPH_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::ai {

struct GraphNode {
    std::string id;
    std::string type; // "PROJECT", "MODULE", "CLASS", "FUNCTION", "DECISION"
    std::string label;
};

struct GraphEdge {
    std::string sourceId;
    std::string targetId;
    std::string relationship; // "DEPENDS_ON", "CONTAINS", "MODIFIED_BY"
};

class KnowledgeGraph {
public:
    static KnowledgeGraph& instance();

    void addNode(const GraphNode& node);
    void addEdge(const GraphEdge& edge);
    std::vector<GraphNode> queryRelatedNodes(const std::string& nodeId) const;

private:
    KnowledgeGraph() = default;
    std::unordered_map<std::string, GraphNode> m_nodes;
    std::vector<GraphEdge> m_edges;
};

} // namespace nexus::ai

#endif // NEXUS_KNOWLEDGE_GRAPH_HPP
