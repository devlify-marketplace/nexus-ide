#include "nexus/cloud/telemetry_manager.hpp"

namespace nexus::cloud {

TelemetryManager& TelemetryManager::instance() {
    static TelemetryManager inst;
    return inst;
}

bool TelemetryManager::enableTelemetry(bool optIn) {
    m_optedIn = optIn;
    return true;
}

TelemetryReport TelemetryManager::collectSnapshot() {
    TelemetryReport rep;
    rep.optedIn           = m_optedIn;
    rep.eventsCollected   = m_optedIn ? 42 : 0; // collect only if opted in
    rep.anonymousSessionId = m_optedIn ? "anon-7e3f9c" : "";
    return rep;
}

bool TelemetryManager::deleteTelemetry() {
    m_optedIn = false;
    return true; // simulate GDPR erasure
}

} // namespace nexus::cloud
