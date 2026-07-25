/**
 * @nexus/native — Native Terminal Backend (C++)
 *
 * Header definitions for C++ PTY process control and signaling.
 */

#pragma once

#include <string>
#include <vector>

namespace nexus {

struct TerminalSession {
    std::string sessionId;
    int masterFd;
    int pid;
    bool active;
};

class TerminalService {
public:
    TerminalService();
    ~TerminalService();

    // Spawns a shell inside a PTY session
    TerminalSession spawnPty(const std::string& shellPath, int cols, int rows);

    // Write input data directly to terminal process stdin
    bool writeData(const TerminalSession& session, const std::string& data);

    // Read terminal stdout/stderr
    std::string readData(const TerminalSession& session);

    // Send POSIX signals
    bool killPty(const TerminalSession& session, int signalCode);
};

} // namespace nexus
