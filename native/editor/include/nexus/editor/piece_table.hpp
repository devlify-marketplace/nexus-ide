#ifndef NEXUS_PIECE_TABLE_HPP
#define NEXUS_PIECE_TABLE_HPP

#include <string>
#include <vector>
#include <cstddef>

namespace nexus::editor {

enum class BufferType {
    ORIGINAL,
    ADD
};

struct Piece {
    BufferType buffer;
    std::size_t start;
    std::size_t length;
};

class PieceTable {
public:
    explicit PieceTable(std::string originalText);

    void insert(std::size_t offset, const std::string& text);
    void remove(std::size_t offset, std::size_t length);
    [[nodiscard]] std::string getText() const;
    [[nodiscard]] std::size_t getLength() const;

private:
    std::string m_originalBuffer;
    std::string m_addBuffer;
    std::vector<Piece> m_pieces;
};

} // namespace nexus::editor

#endif // NEXUS_PIECE_TABLE_HPP
