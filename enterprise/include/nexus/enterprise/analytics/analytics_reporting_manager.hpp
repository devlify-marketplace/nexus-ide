#ifndef NEXUS_ANALYTICS_REPORTING_MANAGER_HPP
#define NEXUS_ANALYTICS_REPORTING_MANAGER_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::analytics {

enum class ReportType {
    executive, engineering, compliance, security,
    devops, financial, audit, aiGovernance,
};

enum class ExportFormat { pdf, csv, excel, json, markdown, html };

struct AnalyticsReport {
    std::string reportId;
    std::string orgId;
    ReportType  type;
    std::string title;
    std::string generatedDate;
    std::string summary;
    std::vector<std::string> sections;   // section titles
    ExportFormat defaultFormat;
    bool readyForExport{false};
};

class AnalyticsReportingManager {
public:
    static AnalyticsReportingManager& instance();

    AnalyticsReport generateReport(const std::string& orgId,
                                    ReportType type,
                                    const std::string& title,
                                    const std::string& summary,
                                    const std::vector<std::string>& sections,
                                    ExportFormat format = ExportFormat::pdf);

    std::string exportReport(const std::string& reportId,
                              ExportFormat format) const;

    const std::vector<AnalyticsReport>& allReports() const;
    size_t reportCountByType(ReportType type) const;

private:
    AnalyticsReportingManager() = default;
    std::vector<AnalyticsReport> _reports;

    static std::string formatLabel(ExportFormat fmt);
};

} // namespace nexus::enterprise::analytics

#endif // NEXUS_ANALYTICS_REPORTING_MANAGER_HPP
