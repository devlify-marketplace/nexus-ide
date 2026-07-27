#include "nexus/enterprise/analytics/forecast_cost_engine.hpp"
#include <algorithm>
#include <numeric>

namespace nexus::enterprise::analytics {

// ── ForecastEngine ──────────────────────────────────────────────────────────

ForecastEngine& ForecastEngine::instance() {
    static ForecastEngine inst;
    return inst;
}

ForecastDimension ForecastEngine::forecastDimension(
    const std::string& label,
    double currentValue,
    double growthRatePct,
    const std::string& horizon,
    const std::string& unit) {

    ForecastDimension d;
    d.label          = label;
    d.currentValue   = currentValue;
    d.growthRatePct  = growthRatePct;
    d.horizon        = horizon;
    d.unit           = unit;
    // Compound growth: forecasted = current × (1 + rate/100)
    d.forecastedValue = currentValue * (1.0 + growthRatePct / 100.0);
    return d;
}

ForecastReport ForecastEngine::generateReport(
    const std::string& orgId,
    const std::string& date,
    const std::vector<ForecastDimension>& dims) {

    ForecastReport r;
    r.reportId      = "fcast-" + std::to_string(_reports.size() + 1);
    r.orgId         = orgId;
    r.generatedDate = date;
    r.dimensions    = dims;

    // Aggregate avg growth to determine outlook
    double avgGrowth = 0.0;
    if (!dims.empty()) {
        avgGrowth = std::accumulate(dims.begin(), dims.end(), 0.0,
            [](double acc, const ForecastDimension& d) {
                return acc + d.growthRatePct;
            }) / static_cast<double>(dims.size());
    }

    r.overallOutlook = avgGrowth < 10.0  ? "stable"
                     : avgGrowth < 30.0  ? "growing"
                     :                     "critical";

    _reports.push_back(r);
    return _reports.back();
}

const std::vector<ForecastReport>& ForecastEngine::allReports() const {
    return _reports;
}

// ── CostOptimizationEngine ──────────────────────────────────────────────────

CostOptimizationEngine& CostOptimizationEngine::instance() {
    static CostOptimizationEngine inst;
    return inst;
}

CostItem CostOptimizationEngine::analyzeCostItem(
    const std::string& category,
    double monthlyUsd,
    double growthRatePct,
    const std::string& suggestion) {

    CostItem item;
    item.category              = category;
    item.monthlyUsd            = monthlyUsd;
    item.forecastNextMonthUsd  = monthlyUsd * (1.0 + growthRatePct / 100.0);
    item.hasOptimization       = !suggestion.empty();
    item.optimizationSuggestion = suggestion;
    return item;
}

CostAnalysisReport CostOptimizationEngine::analyzeOrg(
    const std::string& orgId,
    const std::vector<CostItem>& items) {

    CostAnalysisReport report;
    report.reportId   = "cost-" + std::to_string(_reports.size() + 1);
    report.orgId      = orgId;
    report.items      = items;

    for (const auto& item : items) {
        report.totalMonthlyUsd += item.monthlyUsd;
        if (item.hasOptimization) {
            // Assume 20% savings potential on optimizable items
            report.potentialSavingsUsd += item.monthlyUsd * 0.20;
            report.optimizationCount++;
        }
    }

    _reports.push_back(report);
    return _reports.back();
}

const std::vector<CostAnalysisReport>& CostOptimizationEngine::allReports() const {
    return _reports;
}

} // namespace nexus::enterprise::analytics
