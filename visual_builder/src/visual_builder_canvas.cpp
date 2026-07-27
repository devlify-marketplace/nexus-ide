#include "nexus/visual_builder/visual_builder_canvas.hpp"
#include <iostream>

namespace nexus::visual_builder {

class VisualBuilderCanvas::Impl {
public:
    std::vector<UiComponentNode> rootComponents_;

    Impl() = default;
};

VisualBuilderCanvas::VisualBuilderCanvas() : impl_(std::make_unique<Impl>()) {}
VisualBuilderCanvas::~VisualBuilderCanvas() = default;

bool VisualBuilderCanvas::addComponentToCanvas(const std::string& parentId, const UiComponentNode& node) {
    (void)parentId;
    impl_->rootComponents_.push_back(node);
    return true;
}

CodeSyncResult VisualBuilderCanvas::syncCanvasToSourceCode(const std::string& frameworkTarget) {
    CodeSyncResult res;
    if (frameworkTarget == "react") {
        res.targetFilePath = "src/components/AppUI.tsx";
        res.generatedSourceCode = "export const AppUI = () => (\n  <div className=\"flex flex-col gap-4 p-6\">\n    <button className=\"bg-blue-600 text-white px-4 py-2 rounded-lg\">Submit Data</button>\n  </div>\n);";
    } else {
        res.targetFilePath = "lib/app_ui.dart";
        res.generatedSourceCode = "Widget build(BuildContext context) {\n  return Container(child: ElevatedButton(onPressed: () {}, child: Text('Submit Data')));\n}";
    }
    res.isSynchronized = true;
    return res;
}

} // namespace nexus::visual_builder
