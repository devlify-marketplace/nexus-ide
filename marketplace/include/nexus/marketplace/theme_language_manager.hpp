#ifndef NEXUS_THEME_LANGUAGE_MANAGER_HPP
#define NEXUS_THEME_LANGUAGE_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::marketplace {

// ── ThemeManager ─────────────────────────────────────────────────────────────

enum class ThemeVariant { dark, light, highContrast, custom };

struct Theme {
    std::string   themeId;
    std::string   name;
    std::string   publisherId;
    ThemeVariant  variant;
    std::string   primaryColor;
    std::string   backgroundColor;
    bool          includesIconPack{false};
    bool          includesFonts{false};
    bool          active{false};
    double        rating{0.0};
    long long     downloads{0};
};

class ThemeManager {
public:
    static ThemeManager& instance();

    Theme   registerTheme(const std::string& name,
                           const std::string& publisherId,
                           ThemeVariant variant,
                           const std::string& primaryColor,
                           const std::string& bgColor,
                           bool includesIconPack = false,
                           bool includesFonts   = false);

    bool activateTheme(const std::string& themeId);
    bool deactivateTheme(const std::string& themeId);
    const Theme* activeTheme() const;
    const Theme* findTheme(const std::string& themeId) const;
    std::vector<Theme> byVariant(ThemeVariant v) const;
    const std::vector<Theme>& allThemes() const;

private:
    ThemeManager() = default;
    std::vector<Theme> _themes;
    std::string        _activeThemeId;
};

// ── LanguagePackManager ───────────────────────────────────────────────────────

enum class LanguagePackFeature {
    syntaxHighlighting, lsp, debugAdapter,
    formatter, linter, buildTool,
};

struct LanguagePack {
    std::string   packId;
    std::string   languageName;   // "Rust", "Go", "Python", …
    std::string   publisherId;
    std::string   version;
    std::vector<LanguagePackFeature> features;
    bool          installed{false};
    double        rating{0.0};
    long long     downloads{0};
};

class LanguagePackManager {
public:
    static LanguagePackManager& instance();

    LanguagePack registerPack(const std::string& languageName,
                               const std::string& publisherId,
                               const std::string& version,
                               const std::vector<LanguagePackFeature>& features);

    bool installPack(const std::string& packId);
    bool uninstallPack(const std::string& packId);

    const LanguagePack* findPack(const std::string& packId) const;
    std::vector<LanguagePack> installedPacks() const;
    const std::vector<LanguagePack>& allPacks() const;

private:
    LanguagePackManager() = default;
    std::vector<LanguagePack> _packs;
};

} // namespace nexus::marketplace
#endif // NEXUS_THEME_LANGUAGE_MANAGER_HPP
