#include "nexus/logger.hpp"
#include <chrono>
#include <iomanip>
#include <sstream>

namespace nexus::core {

Logger& Logger::instance() {
    static Logger inst;
    return inst;
}

Logger::~Logger() {
    if (m_fileStream.is_open()) {
        m_fileStream.close();
    }
}

void Logger::setLogFile(const std::string& filePath) {
    std::lock_guard<std::mutex> lock(m_mutex);
    if (m_fileStream.is_open()) {
        m_fileStream.close();
    }
    m_fileStream.open(filePath, std::ios::out | std::ios::app);
}

void Logger::log(LogLevel level, const std::string& message) {
    std::lock_guard<std::mutex> lock(m_mutex);
    const char* levelStr = "INFO";
    switch (level) {
        case LogLevel::DEBUG: levelStr = "DEBUG"; break;
        case LogLevel::INFO:  levelStr = "INFO";  break;
        case LogLevel::WARN:  levelStr = "WARN";  break;
        case LogLevel::ERR:   levelStr = "ERROR"; break;
        case LogLevel::FATAL: levelStr = "FATAL"; break;
    }

    auto now = std::chrono::system_clock::to_time_t(std::chrono::system_clock::now());
    std::ostringstream ss;
    ss << "[" << std::put_time(std::localtime(&now), "%Y-%m-%d %H:%M:%S") << "] ["
       << levelStr << "] " << message << "\n";

    std::string formatted = ss.str();
    std::cout << formatted;
    if (m_fileStream.is_open()) {
        m_fileStream << formatted;
        m_fileStream.flush();
    }
}

} // namespace nexus::core
