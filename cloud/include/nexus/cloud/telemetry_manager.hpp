#ifndef NEXUS_TELEMETRY_MANAGER_HPP
#define NEXUS_TELEMETRY_MANAGER_HPP

#include <string>

namespace nexus::cloud {

struct TelemetryReport {
    bool optedIn{false};
    size_t eventsCollected{0};
    std::string anonymousSessionId;
};

class TelemetryManager {
public:
    static TelemetryManager& instance();

    bool enableTelemetry(bool optIn);
    TelemetryReport collectSnapshot();
    bool deleteTelemetry();   // GDPR: erase all stored telemetry

private:
    TelemetryManager() = default;
    bool m_optedIn{false};
};

} // namespace nexus::cloud

#endif // NEXUS_TELEMETRY_MANAGER_HPP
