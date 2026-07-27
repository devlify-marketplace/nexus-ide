#include "nexus/validation/compat_interop_manager.hpp"
#include <algorithm>

namespace nexus::validation {

// ── CompatibilityValidationManager ───────────────────────────────────────────

CompatibilityValidationManager& CompatibilityValidationManager::instance() {
    static CompatibilityValidationManager inst;
    return inst;
}

OsValidationResult CompatibilityValidationManager::validateTarget(
    OsTarget target, const std::string& label,
    bool core, bool render, bool input, bool plugin) {

    OsValidationResult r;
    r.target   = target;
    r.label    = label;
    r.coreOk   = core;
    r.renderOk = render;
    r.inputOk  = input;
    r.pluginOk = plugin;
    r.passed   = core && render && input && plugin;
    _results.push_back(r);
    return r;
}

size_t CompatibilityValidationManager::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _results.begin(), _results.end(),
        [](const OsValidationResult& r) { return r.passed; }));
}

const std::vector<OsValidationResult>& CompatibilityValidationManager::allResults() const {
    return _results;
}

// ── InteroperabilityManager ───────────────────────────────────────────────────

InteroperabilityManager& InteroperabilityManager::instance() {
    static InteroperabilityManager inst;
    return inst;
}

InteropResult InteroperabilityManager::validateIntegration(
    IntegrationTarget target, const std::string& label,
    bool connect, bool auth, bool sync) {

    InteropResult r;
    r.target    = target;
    r.label     = label;
    r.connectOk = connect;
    r.authOk    = auth;
    r.syncOk    = sync;
    r.passed    = connect && auth && sync;
    _results.push_back(r);
    return r;
}

size_t InteroperabilityManager::passedCount() const {
    return static_cast<size_t>(std::count_if(
        _results.begin(), _results.end(),
        [](const InteropResult& r) { return r.passed; }));
}

const std::vector<InteropResult>& InteroperabilityManager::allResults() const {
    return _results;
}

} // namespace nexus::validation
