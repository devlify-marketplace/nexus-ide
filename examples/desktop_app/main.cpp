#include <QApplication>
#include <QMainWindow>
#include <QPushButton>
#include <QVBoxLayout>
#include <QLabel>
#include <QMessageBox>

class NexusDesktopApp : public QMainWindow {
public:
    NexusDesktopApp() {
        setWindowTitle("Nexus IDE Demo — Cross-Platform Desktop App");
        resize(600, 400);

        auto* centralWidget = new QWidget(this);
        auto* layout = new QVBoxLayout(centralWidget);

        auto* titleLabel = new QLabel("🚀 Built with Nexus IDE C++20/Qt6 Native Engine", this);
        titleLabel->setStyleSheet("font-size: 18px; font-weight: bold; color: #00d2ff;");
        layout->addWidget(titleLabel);

        auto* infoLabel = new QLabel("This desktop application was generated using Nexus IDE Phase 14/19 templates.", this);
        layout->addWidget(infoLabel);

        auto* actionButton = new QPushButton("Click Me to Verify Nexus Engine", this);
        actionButton->setStyleSheet("padding: 10px; font-size: 14px; background-color: #2b2d42; color: #fff; border-radius: 6px;");
        connect(actionButton, &QPushButton::clicked, this, [this]() {
            QMessageBox::information(this, "Nexus IDE", "Verification Successful! C++20 Native Desktop App is running smoothly.");
        });
        layout->addWidget(actionButton);

        setCentralWidget(centralWidget);
    }
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    NexusDesktopApp window;
    window.show();
    return app.exec();
}
