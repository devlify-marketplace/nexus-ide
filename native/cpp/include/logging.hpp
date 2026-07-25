/**
 * @nexus/native — Native Logging & Crash Dumps (C++)
 *
 * Header definitions for asynchronous, structured logging and core dumps.
 */

#pragma once

#include <string>
#include <vector>

namespace nexus {

enum class LogLevel {
    Info,
    Warning,
    Error,
    Fatal
};

class LoggingService {
public:
    LoggingService();
    ~LoggingService();

    // Asynchronous writing of logs
    void logMessage(LogLevel level, const std::string& component, const std::string& message);

    // Save core memory crash dump
    bool writeCrashDump(const std::string& dumpPath, const std::string& crashReason);

    // Register active signal handlers for automatic recovery
    void registerCrashHandlers();
};

} // namespace nexus
