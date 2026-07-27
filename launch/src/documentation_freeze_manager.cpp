#include "nexus/launch/documentation_freeze_manager.hpp"
#include <algorithm>

namespace nexus::launch {

// ── DocumentationFreezeManager ────────────────────────────────────────────────

DocumentationFreezeManager& DocumentationFreezeManager::instance() {
    static DocumentationFreezeManager inst;
    return inst;
}

FrozenDocument DocumentationFreezeManager::registerDocument(
    const std::string& title,
    const std::string& category,
    const std::string& version,
    const std::string& locale,
    int pageCount) {

    FrozenDocument d;
    d.docId = "doc-" + std::to_string(_docs.size() + 1);
    d.title = title;
    d.category = category;
    d.version = version;
    d.locale = locale;
    d.pageCount = pageCount;
    d.status = DocFreezeStatus::draft;
    d.reviewed = false;
    _docs.push_back(d);
    return _docs.back();
}

bool DocumentationFreezeManager::markReviewed(const std::string& docId) {
    for (auto& d : _docs) {
        if (d.docId == docId) {
            d.reviewed = true;
            d.status = DocFreezeStatus::inReview;
            return true;
        }
    }
    return false;
}

bool DocumentationFreezeManager::freezeDocument(const std::string& docId) {
    for (auto& d : _docs) {
        if (d.docId == docId) {
            d.status = DocFreezeStatus::frozen;
            return true;
        }
    }
    return false;
}

bool DocumentationFreezeManager::freezeAll() {
    if (_docs.empty()) return false;
    for (auto& d : _docs) {
        d.reviewed = true;
        d.status = DocFreezeStatus::frozen;
    }
    return true;
}

size_t DocumentationFreezeManager::frozenCount() const {
    return static_cast<size_t>(std::count_if(
        _docs.begin(), _docs.end(),
        [](const FrozenDocument& d) { return d.status == DocFreezeStatus::frozen; }));
}

size_t DocumentationFreezeManager::reviewedCount() const {
    return static_cast<size_t>(std::count_if(
        _docs.begin(), _docs.end(),
        [](const FrozenDocument& d) { return d.reviewed; }));
}

const std::vector<FrozenDocument>& DocumentationFreezeManager::allDocuments() const {
    return _docs;
}

// ── ChangelogManager ──────────────────────────────────────────────────────────

ChangelogManager& ChangelogManager::instance() {
    static ChangelogManager inst;
    return inst;
}

ChangeEntry ChangelogManager::addEntry(
    ChangeCategory category,
    const std::string& title,
    const std::string& description,
    const std::string& milestone,
    const std::string& component) {

    ChangeEntry e;
    e.entryId = "chg-" + std::to_string(_entries.size() + 1);
    e.category = category;
    e.title = title;
    e.description = description;
    e.milestone = milestone;
    e.component = component;
    _entries.push_back(e);
    return e;
}

std::vector<ChangeEntry> ChangelogManager::byCategory(ChangeCategory cat) const {
    std::vector<ChangeEntry> res;
    for (const auto& e : _entries) {
        if (e.category == cat) res.push_back(e);
    }
    return res;
}

size_t ChangelogManager::breakingChangeCount() const {
    return static_cast<size_t>(std::count_if(
        _entries.begin(), _entries.end(),
        [](const ChangeEntry& e) { return e.category == ChangeCategory::breaking; }));
}

size_t ChangelogManager::securityFixCount() const {
    return static_cast<size_t>(std::count_if(
        _entries.begin(), _entries.end(),
        [](const ChangeEntry& e) { return e.category == ChangeCategory::security; }));
}

size_t ChangelogManager::performanceEntryCount() const {
    return static_cast<size_t>(std::count_if(
        _entries.begin(), _entries.end(),
        [](const ChangeEntry& e) { return e.category == ChangeCategory::performance; }));
}

const std::vector<ChangeEntry>& ChangelogManager::allEntries() const {
    return _entries;
}

} // namespace nexus::launch
