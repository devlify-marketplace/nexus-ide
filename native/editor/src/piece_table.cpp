#include "nexus/editor/piece_table.hpp"

namespace nexus::editor {

PieceTable::PieceTable(std::string originalText)
    : m_originalBuffer(std::move(originalText)) {
    if (!m_originalBuffer.empty()) {
        m_pieces.push_back({BufferType::ORIGINAL, 0, m_originalBuffer.size()});
    }
}

void PieceTable::insert(std::size_t offset, const std::string& text) {
    if (text.empty()) return;
    std::size_t addStart = m_addBuffer.size();
    m_addBuffer += text;
    Piece newPiece{BufferType::ADD, addStart, text.size()};

    if (m_pieces.empty()) {
        m_pieces.push_back(newPiece);
        return;
    }

    std::size_t currentOffset = 0;
    for (auto it = m_pieces.begin(); it != m_pieces.end(); ++it) {
        if (offset <= currentOffset + it->length) {
            std::size_t splitPoint = offset - currentOffset;
            if (splitPoint == 0) {
                m_pieces.insert(it, newPiece);
            } else if (splitPoint == it->length) {
                m_pieces.insert(it + 1, newPiece);
            } else {
                Piece left{it->buffer, it->start, splitPoint};
                Piece right{it->buffer, it->start + splitPoint, it->length - splitPoint};
                it = m_pieces.erase(it);
                it = m_pieces.insert(it, left);
                it = m_pieces.insert(it + 1, newPiece);
                m_pieces.insert(it + 1, right);
            }
            return;
        }
        currentOffset += it->length;
    }
    m_pieces.push_back(newPiece);
}

void PieceTable::remove(std::size_t offset, std::size_t length) {
    // Basic implementation for text removal
    std::string text = getText();
    if (offset < text.size()) {
        text.erase(offset, length);
        m_originalBuffer = text;
        m_addBuffer.clear();
        m_pieces.clear();
        if (!m_originalBuffer.empty()) {
            m_pieces.push_back({BufferType::ORIGINAL, 0, m_originalBuffer.size()});
        }
    }
}

std::string PieceTable::getText() const {
    std::string result;
    for (const auto& piece : m_pieces) {
        const std::string& source = (piece.buffer == BufferType::ORIGINAL) ? m_originalBuffer : m_addBuffer;
        result.append(source, piece.start, piece.length);
    }
    return result;
}

std::size_t PieceTable::getLength() const {
    std::size_t total = 0;
    for (const auto& piece : m_pieces) {
        total += piece.length;
    }
    return total;
}

} // namespace nexus::editor
