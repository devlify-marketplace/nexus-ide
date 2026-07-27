#ifndef NEXUS_DOCUMENTATION_MANAGER_HPP
#define NEXUS_DOCUMENTATION_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::ecosystem {

enum class DocCategory {
    userGuide, developerGuide, adminGuide, enterpriseGuide,
    aiGuide, pluginGuide, sdkGuide, apiReference,
    architectureGuide, migrationGuide, troubleshooting, faq,
};

enum class SdkLanguage {
    cpp, python, go, rust, javascript, cli,
};

struct DocPage {
    std::string pageId;
    std::string title;
    DocCategory category;
    std::string content;
    std::string version;         // platform version this doc targets
    std::vector<std::string> tags;
    std::vector<std::string> locales; // supported locales, e.g. {"en","fr","de"}
    bool        indexed{false};
    long long   viewCount{0};
};

struct ApiDocEntry {
    std::string entryId;
    std::string name;            // endpoint or symbol name
    SdkLanguage language;
    std::string signature;
    std::string description;
    std::string exampleCode;
    std::vector<std::string> tags;
};

class DocumentationManager {
public:
    static DocumentationManager& instance();

    DocPage publishPage(const std::string& title,
                         DocCategory category,
                         const std::string& content,
                         const std::string& version,
                         const std::vector<std::string>& tags,
                         const std::vector<std::string>& locales = {"en"});

    ApiDocEntry registerApiDoc(const std::string& name,
                                SdkLanguage language,
                                const std::string& signature,
                                const std::string& description,
                                const std::string& exampleCode,
                                const std::vector<std::string>& tags = {});

    bool markIndexed(const std::string& pageId);
    void recordView(const std::string& pageId);

    std::vector<DocPage> pagesByCategory(DocCategory cat) const;
    std::vector<ApiDocEntry> apiDocsByLanguage(SdkLanguage lang) const;

    const DocPage*      findPage(const std::string& pageId)  const;
    const ApiDocEntry*  findApiDoc(const std::string& id)    const;
    const std::vector<DocPage>&     allPages()    const;
    const std::vector<ApiDocEntry>& allApiDocs()  const;

    size_t indexedCount() const;

private:
    DocumentationManager() = default;
    std::vector<DocPage>     _pages;
    std::vector<ApiDocEntry> _apiDocs;
};

} // namespace nexus::ecosystem
#endif // NEXUS_DOCUMENTATION_MANAGER_HPP
