#include "nexus/undo_engine.hpp"

namespace nexus::core {

void UndoEngine::pushAction(std::shared_ptr<IUndoableAction> action) {
    if (!action) return;
    action->execute();
    m_undoStack.push_back(action);
    m_redoStack.clear();
}

bool UndoEngine::undo() {
    if (m_undoStack.empty()) return false;
    auto action = m_undoStack.back();
    m_undoStack.pop_back();
    action->undo();
    m_redoStack.push_back(action);
    return true;
}

bool UndoEngine::redo() {
    if (m_redoStack.empty()) return false;
    auto action = m_redoStack.back();
    m_redoStack.pop_back();
    action->execute();
    m_undoStack.push_back(action);
    return true;
}

} // namespace nexus::core
