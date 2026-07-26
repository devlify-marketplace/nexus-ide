#ifndef NEXUS_VECTOR_DATABASE_HPP
#define NEXUS_VECTOR_DATABASE_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::ai {

struct VectorItem {
    std::string id;
    std::string text;
    std::string filePath;
    std::vector<float> embedding;
    float score{0.0f};
};

class VectorDatabase {
public:
    virtual ~VectorDatabase() = default;
    virtual bool initialize(const std::string& dbPath) = 0;
    virtual bool insertVector(const VectorItem& item) = 0;
    virtual bool insertBatch(const std::vector<VectorItem>& items) = 0;
    virtual std::vector<VectorItem> searchNearest(const std::vector<float>& queryVector, size_t topK = 5) = 0;
    virtual bool clear() = 0;
    virtual std::string getProviderName() const = 0;
};

class SQLiteVectorProvider : public VectorDatabase {
public:
    bool initialize(const std::string& dbPath) override;
    bool insertVector(const VectorItem& item) override;
    bool insertBatch(const std::vector<VectorItem>& items) override;
    std::vector<VectorItem> searchNearest(const std::vector<float>& queryVector, size_t topK = 5) override;
    bool clear() override;
    std::string getProviderName() const override { return "SQLiteVector"; }
private:
    std::vector<VectorItem> m_storage;
};

class FAISSProvider : public VectorDatabase {
public:
    bool initialize(const std::string& dbPath) override;
    bool insertVector(const VectorItem& item) override;
    bool insertBatch(const std::vector<VectorItem>& items) override;
    std::vector<VectorItem> searchNearest(const std::vector<float>& queryVector, size_t topK = 5) override;
    bool clear() override;
    std::string getProviderName() const override { return "FAISS"; }
private:
    std::vector<VectorItem> m_storage;
};

} // namespace nexus::ai

#endif // NEXUS_VECTOR_DATABASE_HPP
