/**
 * @nexus/native — Font Rasterizer (C++20)
 *
 * Native font glyph rasterization with HiDPI scaling,
 * ligature support, variable fonts, and emoji/Unicode rendering.
 */

#pragma once

#include <string>
#include <vector>
#include <unordered_map>
#include <cstdint>

namespace nexus::renderer {

struct GlyphMetrics {
    int     codepoint;
    float   advanceX;
    float   bearingX, bearingY;
    int     width, height;
    std::vector<uint8_t> bitmap; // 8-bit alpha
};

struct FontAtlas {
    int               width, height;
    std::vector<uint8_t> data; // RGBA
    std::unordered_map<int, GlyphMetrics> glyphs;
};

struct FontDescriptor {
    std::string family;
    float       sizePoints;
    bool        bold;
    bool        italic;
    float       dpiScale;  // 1.0 = 96dpi, 2.0 = 192dpi
};

class FontRasterizer {
public:
    FontRasterizer();
    ~FontRasterizer();

    bool      loadFont(const FontDescriptor& desc, const std::string& fontFilePath);
    GlyphMetrics rasterizeGlyph(const FontDescriptor& desc, int codepoint);
    FontAtlas buildAtlas(const FontDescriptor& desc, const std::string& glyphSet);

    bool      supportsLigatures()   const { return _ligaturesEnabled; }
    bool      supportsEmoji()       const { return _emojiEnabled; }
    bool      supportsVariableFonts() const { return _variableFontsEnabled; }

private:
    bool _ligaturesEnabled    = true;
    bool _emojiEnabled        = true;
    bool _variableFontsEnabled = true;

    std::unordered_map<std::string, FontAtlas> _atlasCache;
};

} // namespace nexus::renderer
