#include "nexus/design_importer/design_importer_pipeline.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::design_importer;

int main() {
    std::cout << "=== Nexus IDE Milestone 213: Design-to-Code Pipeline Test ===" << std::endl;

    DesignImporterPipeline importer;

    std::cout << "[1/2] Importing Figma Design URL & Parsing Vector Components..." << std::endl;
    auto comp = importer.importDesignAsset("https://figma.com/file/abc123xyz", DesignSourceFormat::FigmaFile, "tsx");
    assert(comp.conversionSuccess);
    std::cout << " -> Component Name : " << comp.componentName << std::endl;
    std::cout << " -> Target Language: " << comp.targetLanguage << std::endl;
    std::cout << " -> Extracted Assets: " << comp.assetCount << std::endl;

    std::cout << "\n[2/2] Inspecting Converted Tailwind TSX Component Code..." << std::endl;
    std::cout << comp.generatedCode << std::endl;
    assert(!comp.generatedCode.empty());

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 213: DESIGN IMPORTER PIPELINE PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
