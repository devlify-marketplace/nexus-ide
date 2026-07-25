#include "nexus/language/language_services.hpp"

namespace nexus::language {

LanguageServiceManager& LanguageServiceManager::instance() {
    static LanguageServiceManager inst;
    return inst;
}

void LanguageServiceManager::registerLanguage(const std::string& langId, const std::string& lspServerCmd) {
    m_providers[langId] = lspServerCmd;
}

bool LanguageServiceManager::isLanguageSupported(const std::string& langId) const {
    return m_providers.find(langId) != m_providers.end();
}

void ProjectIndexer::indexFile(const std::string& filePath, const std::string& content) {
    (void)content;
    m_symbolDb["main"] = SymbolLocation{filePath, 1, 1};
}

SymbolLocation ProjectIndexer::findDefinition(const std::string& symbolName) {
    auto it = m_symbolDb.find(symbolName);
    if (it != m_symbolDb.end()) return it->second;
    return SymbolLocation{"", 0, 0};
}

std::vector<std::string> CodeCompletionEngine::getCompletions(const std::string& langId, const std::string& prefix) {
    (void)langId;
    std::vector<std::string> results;
    if (prefix == "std::") {
        results = {"string", "vector", "cout", "unique_ptr"};
    }
    return results;
}

std::string CodeFormatter::formatDocument(const std::string& langId, const std::string& sourceCode) {
    (void)langId;
    return "// Formatted Code\n" + sourceCode;
}

} // namespace nexus::language
