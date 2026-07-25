#include <iostream>
#include <cassert>
#include "nexus/editor/piece_table.hpp"
#include "nexus/editor/cursor_manager.hpp"
#include "nexus/editor/editor_features.hpp"

using namespace nexus::editor;

int main() {
    std::cout << "=== Nexus Native C++20 Code Editor Engine STEP 3 Test ===" << std::endl;

    // 1. Piece Table Text Buffer
    std::cout << "[1/4] Piece Table Text Buffer Test..." << std::endl;
    PieceTable pt("Hello World");
    assert(pt.getText() == "Hello World");
    pt.insert(5, " C++20");
    assert(pt.getText() == "Hello C++20 World");
    std::cout << " -> Piece Table OK!" << std::endl;

    // 2. Multi-Cursor Manager
    std::cout << "[2/4] Multi-Cursor Manager Test..." << std::endl;
    CursorManager cm;
    cm.addCursor(10, 5);
    cm.addCursor(20, 15);
    assert(cm.getCursors().size() == 3);
    std::cout << " -> Multi-Cursor OK!" << std::endl;

    // 3. Syntax Highlighting & Code Folding
    std::cout << "[3/4] Syntax Highlighting & Code Folding Test..." << std::endl;
    SyntaxHighlighter sh;
    auto tokens = sh.highlight("int main() {}");
    assert(!tokens.empty());

    CodeFoldingEngine cfe;
    auto folds = cfe.calculateFoldRanges("int main() { return 0; }");
    assert(folds.size() == 1);
    std::cout << " -> Syntax & Folding OK!" << std::endl;

    // 4. Search & Replace Engine
    std::cout << "[4/4] Search & Replace Engine Test..." << std::endl;
    SearchReplaceEngine sre;
    std::string text = "foo bar foo baz foo";
    auto matches = sre.findMatches(text, "foo");
    assert(matches.size() == 3);

    std::string replaced = sre.replaceAll(text, "foo", "nexus");
    assert(replaced == "nexus bar nexus baz nexus");
    std::cout << " -> Search & Replace OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "STEP 3: ALL NATIVE CODE EDITOR ENGINE MODULES PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
