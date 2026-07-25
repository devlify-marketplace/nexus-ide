/**
 * @nexus/native — Performance Profiler (C++)
 *
 * Header definitions for C++ CPU, Memory, Disk, and AI performance analysis.
 */

#pragma once

#include <string>
#include <vector>

namespace nexus {

struct ProfilerMetrics {
    double cpuUsagePercent;
    unsigned long memoryUsageKb;
    double diskReadMbSec;
    double diskWriteMbSec;
    double networkRxMbSec;
    double networkTxMbSec;
    int activeThreads;
    double aiLatencyMs;
};

class ProfilerService {
public:
    ProfilerService();
    ~ProfilerService();

    // Fetch system-level usage metrics
    ProfilerMetrics getCurrentMetrics(const std::string& workspaceId);

    // Track execution duration of plugins / AI prompts
    void recordEventLatency(const std::string& category, const std::string& name, double durationMs);
};

} // namespace nexus
