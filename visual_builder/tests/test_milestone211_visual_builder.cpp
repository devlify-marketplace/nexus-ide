#include "nexus/visual_builder/visual_builder_canvas.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::visual_builder;

int main() {
    std::cout << "=== Nexus IDE Milestone 211: Visual Drag-and-Drop WYSIWYG Canvas Test ===" << std::endl;

    VisualBuilderCanvas canvas;

    UiComponentNode btn;
    btn.nodeId = "btn-01";
    btn.type = "Button";
    btn.props["label"] = "Submit Data";
    btn.props["variant"] = "primary";

    std::cout << "[1/2] Adding Visual UI Component Node to Canvas..." << std::endl;
    bool added = canvas.addComponentToCanvas("root", btn);
    assert(added);
    std::cout << " -> Component Node Added OK! ID: " << btn.nodeId << std::endl;

    std::cout << "\n[2/2] Synchronizing Canvas Tree with React TSX Source Code..." << std::endl;
    auto res = canvas.syncCanvasToSourceCode("react");
    assert(res.isSynchronized);
    std::cout << " -> Target File Path : " << res.targetFilePath << std::endl;
    std::cout << " -> Generated Code   :\n" << res.generatedSourceCode << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 211: VISUAL UI CANVAS PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
