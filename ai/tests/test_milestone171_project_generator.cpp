#include <iostream>
#include <cassert>
#include "nexus/ai/project_generator/project_generator.hpp"
#include "nexus/ai/project_generator/solution_architect.hpp"
#include "nexus/ai/project_generator/dependency_resolver.hpp"
#include "nexus/ai/project_generator/wizard_engine.hpp"

using namespace nexus::ai;

int main() {
    std::cout << "=== Nexus IDE Milestone 171: AI Project Generator Test Suite ===" << std::endl;

    // 1. C++ Qt Project Generation (full scaffolding)
    std::cout << "[1/5] Testing C++ Qt Project Scaffolding Generation..." << std::endl;
    auto cppProj = ProjectGenerator::instance().generateProject(
        "nexus_app", "C++", "Qt", "CleanArchitecture");
    assert(cppProj.name == "nexus_app");
    assert(cppProj.language == "C++");
    assert(cppProj.generatedFiles.size() >= 10);
    assert(cppProj.requiresApproval);

    // Verify essential files are present
    bool hasCmake = false, hasCI = false, hasDocker = false;
    for (const auto& f : cppProj.generatedFiles) {
        if (f == "CMakeLists.txt") hasCmake = true;
        if (f == ".github/workflows/ci.yml") hasCI = true;
        if (f == "docker/Dockerfile") hasDocker = true;
    }
    assert(hasCmake && hasCI && hasDocker);
    std::cout << " -> C++ Project Scaffolding OK!" << std::endl;

    // 2. Multi-Language Projects (Python & Go)
    std::cout << "[2/5] Testing Multi-Language Project Generation (Python & Go)..." << std::endl;
    auto pyProj = ProjectGenerator::instance().generateProject(
        "api_service", "Python", "FastAPI");
    assert(!pyProj.generatedFiles.empty());

    auto goProj = ProjectGenerator::instance().generateProject(
        "go_backend", "Go", "Gin");
    assert(!goProj.generatedFiles.empty());
    std::cout << " -> Multi-Language Project Generation OK!" << std::endl;

    // 3. Architecture Planning (CleanArch, Microservices, CQRS)
    std::cout << "[3/5] Testing Architecture Planner (CleanArchitecture, Microservices, CQRS)..." << std::endl;
    auto cleanPlan = SolutionArchitect::instance().planArchitecture("API", "C++", "CleanArchitecture");
    assert(cleanPlan.architectureStyle == "CleanArchitecture");
    assert(cleanPlan.layers.size() == 4);
    assert(!cleanPlan.rationale.empty());

    auto msPlan = SolutionArchitect::instance().planArchitecture("Platform", "Go", "Microservices");
    assert(msPlan.layers.size() == 4);

    auto cqrsPlan = SolutionArchitect::instance().planArchitecture("System", "C++", "CQRS");
    assert(!cqrsPlan.modules.empty());
    std::cout << " -> Architecture Planner OK!" << std::endl;

    // 4. Language-Aware Dependency Resolution
    std::cout << "[4/5] Testing Language-Aware Dependency Resolver..." << std::endl;
    auto cppDeps = DependencyResolver::instance().resolveDependencies("C++", "Qt");
    assert(cppDeps.size() >= 3);
    assert(cppDeps[0].isCompatible);
    assert(cppDeps[0].packageManager == "cmake");

    auto pyDeps = DependencyResolver::instance().resolveDependencies("Python", "FastAPI");
    assert(pyDeps.size() >= 3);
    assert(pyDeps[0].packageManager == "pip");
    std::cout << " -> Dependency Resolver OK!" << std::endl;

    // 5. Interactive Wizard with Auto-Defaults
    std::cout << "[5/5] Testing Interactive Project Wizard with Smart Defaults..." << std::endl;
    auto sel = WizardEngine::instance().buildWizardSelection(
        "MyApp", "C++", "Qt", {"Auth", "Docker", "CI/CD"});
    assert(sel.projectName == "MyApp");
    assert(sel.architecture == "CleanArchitecture");
    assert(sel.deploymentTarget == "Docker");
    assert(sel.selectedFeatures.size() == 3);

    auto goPySel = WizardEngine::instance().buildWizardSelection(
        "GoAPI", "Go", "Gin", {"Auth", "PostgreSQL"});
    assert(goPySel.architecture == "Hexagonal");
    assert(goPySel.database == "PostgreSQL");
    std::cout << " -> Project Wizard OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "MILESTONE 171: AI PROJECT GENERATOR TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;

    return 0;
}
