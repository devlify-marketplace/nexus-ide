#ifndef NEXUS_UNDO_ENGINE_HPP
#define NEXUS_UNDO_ENGINE_HPP

#include <memory>
#include <vector>
#include <string>

namespace nexus::core {

class IUndoableAction {
public:
    virtual ~IUndoableAction() = default;
    virtual void execute() = 0;
    virtual void undo() = 0;
    virtual std::string name() const = 0;
};

class UndoEngine {
public:
    UndoEngine() = default;

    void pushAction(std::shared_ptr<IUndoableAction> action);
    bool undo();
    bool redo();

    [[nodiscard]] bool canUndo() const { return !m_undoStack.empty(); }
    [[nodiscard]] bool canRedo() const { return !m_redoStack.empty(); }

private:
    std::vector<std::shared_ptr<IUndoableAction>> m_undoStack;
    std::vector<std::shared_ptr<IUndoableAction>> m_redoStack;
};

} // namespace nexus::core

#endif // NEXUS_UNDO_ENGINE_HPP
