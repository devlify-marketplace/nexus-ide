#include <iostream>
#include <cassert>
#include "nexus/editor/editor_engine.hpp"

using namespace nexus::editor;

int main() {
    std::cout << "=== Nexus IDE Phase 3: Professional Editor Engine Test Suite ===" << std::endl;

    // 1. Text Buffer Engine
    std::cout << "[1/4] Testing Text Buffer Engine..." << std::endl;
    TextBufferEngine buffer("Hello World");
    buffer.insert(5, " C++20");
    assert(buffer.getText() == "Hello C++20 World");
    std::cout << " -> Text Buffer Engine OK!" << std::endl;

    // 2. Cursor Engine
    std::cout << "[2/4] Testing Multi-Cursor Engine..." << std::endl;
    CursorEngine cursor;
    cursor.addCursor(10, 5);
    assert(cursor.count() == 2);
    std::cout << " -> Multi-Cursor Engine OK!" << std::endl;

    // 3. Search Engine
    std::cout << "[3/4] Testing Regex & String Search Engine..." << std::endl;
    SearchEngine search;
    auto matches = search.findMatches("foo bar foo baz foo", "foo");
    assert(matches.size() == 3);
    std::cout << " -> Search Engine OK!" << std::endl;

    // 4. Auto Completion Framework & Code Folding
    std::cout << "[4/4] Testing Auto Completion & Code Folding..." << std::endl;
    AutoCompleteFramework ac;
    ac.registerProvider("C++20 Provider");
    assert(ac.getProviderCount() == 1);

    CodeFoldingEngine folding;
    auto folds = folding.getFoldRegions("void foo() { return; }");
    assert(folds.size() == 1);
    std::cout << " -> Auto Completion & Folding OK!" << std::endl;

    std::cout << "\n=======================================================" << std::endl;
    std::cout << "PHASE 3: PROFESSIONAL EDITOR ENGINE TEST PASSED! ✅" << std::endl;
    std::cout << "=======================================================" << std::endl;
    return 0;
}
