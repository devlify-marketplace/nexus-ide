#include <iostream>
#include <cassert>
#include "nexus/ai/documentation/documentation_manager.hpp"
#include "nexus/ai/documentation/documentation_generator.hpp"
#include "nexus/ai/documentation/diagram_generator.hpp"
#include "nexus/ai/documentation/documentation_validator.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 169: AI Documentation Platform Test Suite ===" << std::endl;

    // 1. Doc Engine Initialization & Multi-Format Export
    std::cout << "[1/5] Testing Documentation Engine Init & Export..." << std::endl;
    assert(DocumentationManager::instance().initializeDocEngine("."));

    auto mdPkg = DocumentationManager::instance().exportDocumentation("Markdown");
    assert(mdPkg.format == "Markdown");
    assert(mdPkg.outputFiles.size() >= 4);
    assert(mdPkg.totalSizeBytes > 0);

    auto htmlPkg = DocumentationManager::instance().exportDocumentation("HTML");
    assert(htmlPkg.outputFiles.size() >= 3);
    std::cout << " -> Doc Engine Init & Export OK!" << std::endl;

    // 2. README & Changelog Auto-Generation
    std::cout << "[2/5] Testing README & Changelog Auto-Generation..." << std::endl;
    auto readme = DocumentationGenerator::instance().generateReadme("Nexus IDE");
    assert(readme.filename == "README.md");
    assert(readme.requiresApproval);
    assert(readme.content.find("Nexus IDE") != std::string::npos);

    auto changelog = DocumentationGenerator::instance().generateChangelog(
        {"feat(ai): M168 refactoring engine", "feat(ai): M167 debugging platform"});
    assert(changelog.filename == "CHANGELOG.md");
    assert(changelog.content.find("M168") != std::string::npos);
    std::cout << " -> README & Changelog Generation OK!" << std::endl;

    // 3. API Documentation Generation
    std::cout << "[3/5] Testing API Documentation Generator (Doxygen/Markdown)..." << std::endl;
    auto apiDoc = DocumentationGenerator::instance().generateApiDoc("ai_platform.hpp");
    assert(apiDoc.filename == "API.md");
    assert(apiDoc.content.find("AIRuntimeManager") != std::string::npos);
    std::cout << " -> API Documentation Generator OK!" << std::endl;

    // 4. Class & Dependency Diagram Generation (Mermaid)
    std::cout << "[4/5] Testing Class & Dependency Diagram Generator (Mermaid)..." << std::endl;
    auto classDiag = DiagramGenerator::instance().generateDiagram(
        DiagramKind::CLASS_DIAGRAM, "ai_platform");
    assert(!classDiag.mermaidSource.empty());
    assert(classDiag.mermaidSource.find("classDiagram") != std::string::npos);

    auto depGraph = DiagramGenerator::instance().generateDiagram(
        DiagramKind::DEPENDENCY_GRAPH, "orchestrator");
    assert(depGraph.mermaidSource.find("AIOrchestrator") != std::string::npos);
    std::cout << " -> Diagram Generator OK!" << std::endl;

    // 5. Documentation Validation (Outdated, Broken Links, Missing Refs)
    std::cout << "[5/5] Testing Documentation Validator (Outdated, Broken Links, Missing Refs)..." << std::endl;
    auto issues = DocumentationValidator::instance().validateWorkspaceDocs(".");
    assert(issues.size() >= 3);
    assert(issues[0].issueType == "OUTDATED");
    assert(issues[1].issueType == "MISSING_API_REF");
    assert(issues[2].issueType == "BROKEN_LINK");
    std::cout << " -> Documentation Validator OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 169: AI DOCUMENTATION PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
