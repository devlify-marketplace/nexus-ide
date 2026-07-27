#ifndef NEXUS_VISUAL_BUILDER_CANVAS_HPP
#define NEXUS_VISUAL_BUILDER_CANVAS_HPP

#include <string>
#include <vector>
#include <memory>
#include <unordered_map>

namespace nexus::visual_builder {

struct UiComponentNode {
    std::string nodeId;
    std::string type; // "Button", "Container", "TextInput", "FlexLayout"
    std::unordered_map<std::string, std::string> props;
    std::vector<UiComponentNode> children;
};

struct CodeSyncResult {
    std::string targetFilePath;
    std::string generatedSourceCode; // JSX, Dart, or HTML
    bool isSynchronized{true};
};

class VisualBuilderCanvas {
public:
    VisualBuilderCanvas();
    ~VisualBuilderCanvas();

    bool addComponentToCanvas(const std::string& parentId, const UiComponentNode& node);
    CodeSyncResult syncCanvasToSourceCode(const std::string& frameworkTarget); // "react" or "flutter"

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::visual_builder

#endif // NEXUS_VISUAL_BUILDER_CANVAS_HPP
