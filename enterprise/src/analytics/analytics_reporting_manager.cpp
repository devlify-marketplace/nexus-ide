#include "nexus/enterprise/analytics/analytics_reporting_manager.hpp"
#include <algorithm>

namespace nexus::enterprise::analytics {

AnalyticsReportingManager& AnalyticsReportingManager::instance() {
    static AnalyticsReportingManager inst;
    return inst;
}

AnalyticsReport AnalyticsReportingManager::generateReport(
    const std::string& orgId,
    ReportType type,
    const std::string& title,
    const std::string& summary,
    const std::vector<std::string>& sections,
    ExportFormat format) {

    AnalyticsReport r;
    r.reportId       = "rpt-" + std::to_string(_reports.size() + 1);
    r.orgId          = orgId;
    r.type           = type;
    r.title          = title;
    r.summary        = summary;
    r.sections       = sections;
    r.defaultFormat  = format;
    r.readyForExport = true;
    _reports.push_back(r);
    return _reports.back();
}

std::string AnalyticsReportingManager::exportReport(
    const std::string& reportId,
    ExportFormat format) const {

    const auto it = std::find_if(_reports.begin(), _reports.end(),
        [&](const AnalyticsReport& r) { return r.reportId == reportId; });
    if (it == _reports.end()) return "";

    // Production: render to actual format bytes.
    // Returns a descriptor string confirming format + report title.
    return "[" + formatLabel(format) + "] " + it->title;
}

const std::vector<AnalyticsReport>& AnalyticsReportingManager::allReports() const {
    return _reports;
}

size_t AnalyticsReportingManager::reportCountByType(ReportType type) const {
    return static_cast<size_t>(std::count_if(
        _reports.begin(), _reports.end(),
        [type](const AnalyticsReport& r) { return r.type == type; }));
}

std::string AnalyticsReportingManager::formatLabel(ExportFormat fmt) {
    switch (fmt) {
        case ExportFormat::pdf:      return "PDF";
        case ExportFormat::csv:      return "CSV";
        case ExportFormat::excel:    return "Excel";
        case ExportFormat::json:     return "JSON";
        case ExportFormat::markdown: return "Markdown";
        case ExportFormat::html:     return "HTML";
        default:                     return "Unknown";
    }
}

} // namespace nexus::enterprise::analytics
