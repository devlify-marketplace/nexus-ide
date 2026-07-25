#ifndef NEXUS_EDITOR_WINDOW_HPP
#define NEXUS_EDITOR_WINDOW_HPP

#include <string>

namespace nexus::ui {

class EditorWindow {
public:
    explicit EditorWindow(std::string filePath);

    void openFile(const std::string& path);
    [[nodiscard]] const std::string& getFilePath() const { return m_filePath; }
    [[nodiscard]] std::string getContent() const { return m_content; }
    void setContent(const std::string& content);

private:
    std::string m_filePath;
    std::string m_content;
};

} // namespace nexus::ui

#endif // NEXUS_EDITOR_WINDOW_HPP
