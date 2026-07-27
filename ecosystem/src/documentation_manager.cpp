#include "nexus/ecosystem/documentation_manager.hpp"
#include <algorithm>

namespace nexus::ecosystem {

DocumentationManager& DocumentationManager::instance() {
    static DocumentationManager inst;
    return inst;
}

DocPage DocumentationManager::publishPage(
    const std::string& title,
    DocCategory category,
    const std::string& content,
    const std::string& version,
    const std::vector<std::string>& tags,
    const std::vector<std::string>& locales) {

    DocPage p;
    p.pageId   = "doc-" + std::to_string(
        std::hash<std::string>{}(title + version) & 0xFFFFFF);
    p.title    = title;
    p.category = category;
    p.content  = content;
    p.version  = version;
    p.tags     = tags;
    p.locales  = locales;
    p.indexed  = false;
    p.viewCount = 0;
    _pages.push_back(p);
    return _pages.back();
}

ApiDocEntry DocumentationManager::registerApiDoc(
    const std::string& name,
    SdkLanguage language,
    const std::string& signature,
    const std::string& description,
    const std::string& exampleCode,
    const std::vector<std::string>& tags) {

    ApiDocEntry e;
    e.entryId     = "api-" + std::to_string(
        std::hash<std::string>{}(name + signature) & 0xFFFFFF);
    e.name        = name;
    e.language    = language;
    e.signature   = signature;
    e.description = description;
    e.exampleCode = exampleCode;
    e.tags        = tags;
    _apiDocs.push_back(e);
    return _apiDocs.back();
}

bool DocumentationManager::markIndexed(const std::string& pageId) {
    for (auto& p : _pages) {
        if (p.pageId == pageId) { p.indexed = true; return true; }
    }
    return false;
}

void DocumentationManager::recordView(const std::string& pageId) {
    for (auto& p : _pages) if (p.pageId == pageId) { p.viewCount++; return; }
}

std::vector<DocPage> DocumentationManager::pagesByCategory(DocCategory cat) const {
    std::vector<DocPage> r;
    for (const auto& p : _pages) if (p.category == cat) r.push_back(p);
    return r;
}

std::vector<ApiDocEntry> DocumentationManager::apiDocsByLanguage(SdkLanguage lang) const {
    std::vector<ApiDocEntry> r;
    for (const auto& e : _apiDocs) if (e.language == lang) r.push_back(e);
    return r;
}

const DocPage* DocumentationManager::findPage(const std::string& id) const {
    for (const auto& p : _pages) if (p.pageId == id) return &p;
    return nullptr;
}

const ApiDocEntry* DocumentationManager::findApiDoc(const std::string& id) const {
    for (const auto& e : _apiDocs) if (e.entryId == id) return &e;
    return nullptr;
}

const std::vector<DocPage>&     DocumentationManager::allPages()   const { return _pages; }
const std::vector<ApiDocEntry>& DocumentationManager::allApiDocs() const { return _apiDocs; }

size_t DocumentationManager::indexedCount() const {
    return static_cast<size_t>(std::count_if(
        _pages.begin(), _pages.end(),
        [](const DocPage& p) { return p.indexed; }));
}

} // namespace nexus::ecosystem
