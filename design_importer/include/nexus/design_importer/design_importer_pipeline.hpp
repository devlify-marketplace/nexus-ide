#ifndef NEXUS_DESIGN_IMPORTER_PIPELINE_HPP
#define NEXUS_DESIGN_IMPORTER_PIPELINE_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::design_importer {

enum class DesignSourceFormat {
    FigmaFile,
    FramerComponent,
    SketchDocument
};

struct ImportedComponent {
    std::string componentName;
    std::string targetLanguage; // "jsx", "tsx", "dart"
    std::string generatedCode;
    size_t assetCount{0};
    bool conversionSuccess{true};
};

class DesignImporterPipeline {
public:
    DesignImporterPipeline();
    ~DesignImporterPipeline();

    ImportedComponent importDesignAsset(const std::string& designUrlOrPath, DesignSourceFormat format, const std::string& targetLang = "tsx");

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::design_importer

#endif // NEXUS_DESIGN_IMPORTER_PIPELINE_HPP
