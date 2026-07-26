#include "nexus/ai/digital_twin/knowledge_graph.hpp"

namespace nexus::ai {

KnowledgeGraph& KnowledgeGraph::instance() {
    static KnowledgeGraph inst;
    return inst;
}

void KnowledgeGraph::addNode(const GraphNode& node) {
    m_nodes[node.id] = node;
}

void KnowledgeGraph::addEdge(const GraphEdge& edge) {
    m_edges.push_back(edge);
}

std::vector<GraphNode> KnowledgeGraph::queryRelatedNodes(const std::string& nodeId) const {
    std::vector<GraphNode> results;
    for (const auto& edge : m_edges) {
        if (edge.sourceId == nodeId) {
            auto it = m_nodes.find(edge.targetId);
            if (it != m_nodes.end()) {
                results.push_back(it->second);
            }
        }
    }
    return results;
}

} // namespace nexus::ai
