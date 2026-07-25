#ifndef NEXUS_THEME_ENGINE_HPP
#define NEXUS_THEME_ENGINE_HPP

#include <string>

namespace nexus::ui {

class ThemeEngine {
public:
    static ThemeEngine& instance();

    std::string getDarkGlassmorphismStyleSheet() const;
    void applyTheme(const std::string& themeName);

private:
    ThemeEngine() = default;
    std::string m_currentTheme{"DarkGlassmorphism"};
};

} // namespace nexus::ui

#endif // NEXUS_THEME_ENGINE_HPP
