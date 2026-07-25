#ifndef NEXUS_LANGUAGE_SERVICES_HPP
#define NEXUS_LANGUAGE_SERVICES_HPP

#include <string>
#include <vector>
#include <unordered_map>

namespace nexus::language {

struct SymbolLocation {
    std::string filePath;
    std::size_t line;
    std::size_t column;
};

struct DiagnosticItem {
    enum class Severity { Error, Warning, Hint };
    Severity severity;
    std::string message;
    std::size_t line;
};

class LanguageServiceManager {
public:
    static LanguageServiceManager& instance();
    void registerLanguage(const std::string& langId, const std::string& lspServerCmd);
    [[nodiscard]] bool isLanguageSupported(const std::string& langId) const;
    [[nodiscard]] std::size_t getSupportedLanguageCount() const { return m_providers.size(); }
private:
    LanguageServiceManager() = default;
    std::unordered_map<std::string, std::string> m_providers;
};

class ProjectIndexer {
public:
    void indexFile(const std::string& filePath, const std::string& content);
    SymbolLocation findDefinition(const std::string& symbolName);
private:
    std::unordered_map<std::string, SymbolLocation> m_symbolDb;
};

class CodeCompletionEngine {
public:
    std::vector<std::string> getCompletions(const std::string& langId, const std::string& prefix);
};

class CodeFormatter {
public:
    std::string formatDocument(const std::string& langId, const std::string& sourceCode);
};

} // namespace nexus::language

#endif // NEXUS_LANGUAGE_SERVICES_HPP
