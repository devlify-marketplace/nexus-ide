#include "nexus/marketplace/theme_language_manager.hpp"
#include <algorithm>

namespace nexus::marketplace {

// ── ThemeManager ──────────────────────────────────────────────────────────────

ThemeManager& ThemeManager::instance() {
    static ThemeManager inst;
    return inst;
}

Theme ThemeManager::registerTheme(
    const std::string& name,
    const std::string& publisherId,
    ThemeVariant variant,
    const std::string& primaryColor,
    const std::string& bgColor,
    bool includesIconPack,
    bool includesFonts) {

    Theme t;
    t.themeId          = "theme-" + std::to_string(
        std::hash<std::string>{}(publisherId + name) & 0xFFFFFF);
    t.name             = name;
    t.publisherId      = publisherId;
    t.variant          = variant;
    t.primaryColor     = primaryColor;
    t.backgroundColor  = bgColor;
    t.includesIconPack = includesIconPack;
    t.includesFonts    = includesFonts;
    t.active           = false;
    _themes.push_back(t);
    return _themes.back();
}

bool ThemeManager::activateTheme(const std::string& themeId) {
    bool found = false;
    for (auto& t : _themes) {
        if (t.themeId == themeId) { t.active = true; found = true; }
        else                       { t.active = false; }
    }
    if (found) _activeThemeId = themeId;
    return found;
}

bool ThemeManager::deactivateTheme(const std::string& themeId) {
    for (auto& t : _themes) {
        if (t.themeId == themeId && t.active) {
            t.active = false;
            _activeThemeId.clear();
            return true;
        }
    }
    return false;
}

const Theme* ThemeManager::activeTheme() const {
    if (_activeThemeId.empty()) return nullptr;
    return findTheme(_activeThemeId);
}

const Theme* ThemeManager::findTheme(const std::string& id) const {
    for (const auto& t : _themes) if (t.themeId == id) return &t;
    return nullptr;
}

std::vector<Theme> ThemeManager::byVariant(ThemeVariant v) const {
    std::vector<Theme> r;
    for (const auto& t : _themes) if (t.variant == v) r.push_back(t);
    return r;
}

const std::vector<Theme>& ThemeManager::allThemes() const { return _themes; }

// ── LanguagePackManager ───────────────────────────────────────────────────────

LanguagePackManager& LanguagePackManager::instance() {
    static LanguagePackManager inst;
    return inst;
}

LanguagePack LanguagePackManager::registerPack(
    const std::string& languageName,
    const std::string& publisherId,
    const std::string& version,
    const std::vector<LanguagePackFeature>& features) {

    LanguagePack p;
    p.packId       = "lang-" + std::to_string(
        std::hash<std::string>{}(languageName + version) & 0xFFFFFF);
    p.languageName = languageName;
    p.publisherId  = publisherId;
    p.version      = version;
    p.features     = features;
    p.installed    = false;
    _packs.push_back(p);
    return _packs.back();
}

bool LanguagePackManager::installPack(const std::string& packId) {
    for (auto& p : _packs) {
        if (p.packId == packId && !p.installed) {
            p.installed = true;
            p.downloads++;
            return true;
        }
    }
    return false;
}

bool LanguagePackManager::uninstallPack(const std::string& packId) {
    for (auto& p : _packs) {
        if (p.packId == packId && p.installed) {
            p.installed = false;
            return true;
        }
    }
    return false;
}

const LanguagePack* LanguagePackManager::findPack(const std::string& id) const {
    for (const auto& p : _packs) if (p.packId == id) return &p;
    return nullptr;
}

std::vector<LanguagePack> LanguagePackManager::installedPacks() const {
    std::vector<LanguagePack> r;
    for (const auto& p : _packs) if (p.installed) r.push_back(p);
    return r;
}

const std::vector<LanguagePack>& LanguagePackManager::allPacks() const {
    return _packs;
}

} // namespace nexus::marketplace
