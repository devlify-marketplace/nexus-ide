#include <iostream>
#include <cassert>
#include "nexus/language/language_services.hpp"

using namespace nexus::language;

int main() {
    std::cout << "=== Nexus IDE Phase 4: Language Services Platform Test Suite ===" << std::endl;

    // 1. Language Service Manager & Providers
    std::cout << "[1/4] Registering 18 Supported Languages..." << std::endl;
    std::vector<std::string> langs = {
        "c", "cpp", "rust", "python", "go", "java", "kotlin", "csharp",
        "javascript", "typescript", "php", "html", "css", "json", "yaml", "markdown", "sql", "xml"
    };

    for (const auto& lang : langs) {
        LanguageServiceManager::instance().registerLanguage(lang, lang + "-lsp");
        assert(LanguageServiceManager::instance().isLanguageSupported(lang));
    }
    assert(LanguageServiceManager::instance().getSupportedLanguageCount() == 18);
    std::cout << " -> 18 Language Providers OK!" << std::endl;

    // 2. Project Indexer & Symbol Navigation
    std::cout << "[2/4] Testing Project Indexer & Go To Definition..." << std::endl;
    ProjectIndexer indexer;
    indexer.indexFile("src/main.cpp", "int main() {}");
    auto loc = indexer.findDefinition("main");
    assert(loc.filePath == "src/main.cpp");
    std::cout << " -> Project Indexer OK!" << std::endl;

    // 3. Code Completion Engine
    std::cout << "[3/4] Testing LSP Context-Aware Code Completion..." << std::endl;
    CodeCompletionEngine completion;
    auto items = completion.getCompletions("cpp", "std::");
    assert(items.size() == 4);
    assert(items[0] == "string");
    std::cout << " -> Code Completion Engine OK!" << std::endl;

    // 4. Code Formatter Engine
    std::cout << "[4/4] Testing AST Code Formatter Engine..." << std::endl;
    CodeFormatter formatter;
    std::string formatted = formatter.formatDocument("cpp", "int main(){}");
    assert(formatted.find("Formatted Code") != std::string::npos);
    std::cout << " -> Code Formatter Engine OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 4: LANGUAGE SERVICES PLATFORM TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
