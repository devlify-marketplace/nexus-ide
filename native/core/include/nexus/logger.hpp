#ifndef NEXUS_LOGGER_HPP
#define NEXUS_LOGGER_HPP

#include <string>
#include <mutex>
#include <fstream>
#include <iostream>

namespace nexus::core {

enum class LogLevel {
    DEBUG,
    INFO,
    WARN,
    ERR,
    FATAL
};

class Logger {
public:
    static Logger& instance();

    void setLogFile(const std::string& filePath);
    void log(LogLevel level, const std::string& message);

    void debug(const std::string& msg) { log(LogLevel::DEBUG, msg); }
    void info(const std::string& msg)  { log(LogLevel::INFO, msg); }
    void warn(const std::string& msg)  { log(LogLevel::WARN, msg); }
    void error(const std::string& msg) { log(LogLevel::ERR, msg); }
    void fatal(const std::string& msg) { log(LogLevel::FATAL, msg); }

private:
    Logger() = default;
    ~Logger();
    std::mutex m_mutex;
    std::ofstream m_fileStream;
};

} // namespace nexus::core

#endif // NEXUS_LOGGER_HPP
