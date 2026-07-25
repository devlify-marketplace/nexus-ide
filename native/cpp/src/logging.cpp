/**
 * @nexus/native — Native Logging & Crash Dumps (C++)
 *
 * Implements C++ signal hooks, structured crash logs, and binary recovery markers.
 */

#include "logging.hpp"
#include <iostream>
#include <fstream>
#include <chrono>

#if defined(__linux__) || defined(__APPLE__)
#include <signal.h>
#include <execinfo.h>
#endif

namespace nexus {

// Global signal handler callback
static void signalHandler(int sig) {
    std::cerr << "[CRASH] Received signal: " << sig << "\n";
    
#if defined(__linux__) || defined(__APPLE__)
    void* array[16];
    size_t size = backtrace(array, 16);
    backtrace_symbols_fd(array, size, STDERR_FILENO);
#endif

    // Exit immediately to allow crash recovery manager to restart process
    exit(sig);
}

LoggingService::LoggingService() {}
LoggingService::~LoggingService() {}

void LoggingService::logMessage(LogLevel level, const std::string& component, const std::string& message) {
    std::string levelStr = "INFO";
    switch (level) {
        case LogLevel::Info: levelStr = "INFO"; break;
        case LogLevel::Warning: levelStr = "WARN"; break;
        case LogLevel::Error: levelStr = "ERROR"; break;
        case LogLevel::Fatal: levelStr = "FATAL"; break;
    }

    // Simulate async file/console log output
    std::cout << "[Native][" << levelStr << "][" << component << "] " << message << "\n";
}

bool LoggingService::writeCrashDump(const std::string& dumpPath, const std::string& crashReason) {
    std::ofstream dumpFile(dumpPath);
    if (!dumpFile.is_open()) return false;

    dumpFile << "=== NEXUS IDE CRASH REPORT ===\n";
    dumpFile << "Reason: " << crashReason << "\n";
    dumpFile << "Timestamp: " << std::chrono::system_clock::to_time_t(std::chrono::system_clock::now()) << "\n";
    dumpFile << "Trace:\n  (simulated native stack trace frame 0)\n  (simulated native stack trace frame 1)\n";
    
    return true;
}

void LoggingService::registerCrashHandlers() {
#if defined(__linux__) || defined(__APPLE__)
    signal(SIGSEGV, signalHandler);
    signal(SIGABRT, signalHandler);
    signal(SIGFPE, signalHandler);
#endif
}

} // namespace nexus
