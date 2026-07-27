#ifndef NEXUS_FORECAST_COST_ENGINE_HPP
#define NEXUS_FORECAST_COST_ENGINE_HPP

#include <string>
#include <vector>

namespace nexus::enterprise::analytics {

// ── ForecastEngine ──────────────────────────────────────────────────────────

struct ForecastDimension {
    std::string label;          // e.g. "Infrastructure Growth"
    double currentValue{0.0};
    double forecastedValue{0.0};
    double growthRatePct{0.0};
    std::string horizon;        // e.g. "90 days"
    std::string unit;           // "GB", "vCPU", "USD", "seats"
};

struct ForecastReport {
    std::string reportId;
    std::string orgId;
    std::string generatedDate;
    std::vector<ForecastDimension> dimensions;
    std::string overallOutlook;  // "stable" | "growing" | "critical"
};

class ForecastEngine {
public:
    static ForecastEngine& instance();

    ForecastDimension forecastDimension(const std::string& label,
                                         double currentValue,
                                         double growthRatePct,
                                         const std::string& horizon,
                                         const std::string& unit);

    ForecastReport generateReport(const std::string& orgId,
                                   const std::string& date,
                                   const std::vector<ForecastDimension>& dims);

    const std::vector<ForecastReport>& allReports() const;

private:
    ForecastEngine() = default;
    std::vector<ForecastReport> _reports;
};

// ── CostOptimizationEngine ──────────────────────────────────────────────────

struct CostItem {
    std::string category;       // "cloud", "ai_api", "storage", "bandwidth", "licensing"
    double      monthlyUsd{0.0};
    double      forecastNextMonthUsd{0.0};
    bool        hasOptimization{false};
    std::string optimizationSuggestion;
};

struct CostAnalysisReport {
    std::string reportId;
    std::string orgId;
    std::vector<CostItem> items;
    double totalMonthlyUsd{0.0};
    double potentialSavingsUsd{0.0};
    int    optimizationCount{0};
};

class CostOptimizationEngine {
public:
    static CostOptimizationEngine& instance();

    CostItem analyzeCostItem(const std::string& category,
                              double monthlyUsd,
                              double growthRatePct,
                              const std::string& suggestion = "");

    CostAnalysisReport analyzeOrg(const std::string& orgId,
                                   const std::vector<CostItem>& items);

    const std::vector<CostAnalysisReport>& allReports() const;

private:
    CostOptimizationEngine() = default;
    std::vector<CostAnalysisReport> _reports;
};

} // namespace nexus::enterprise::analytics

#endif // NEXUS_FORECAST_COST_ENGINE_HPP
