#ifndef NEXUS_MEMORY_MANAGER_HPP
#define NEXUS_MEMORY_MANAGER_HPP

#include <cstddef>
#include <vector>
#include <mutex>
#include <memory>

namespace nexus::core {

class MemoryPool {
public:
    explicit MemoryPool(std::size_t blockSize, std::size_t blockCount);
    ~MemoryPool();

    void* allocate();
    void deallocate(void* ptr);

    [[nodiscard]] std::size_t getUsedBlocks() const { return m_usedBlocks; }
    [[nodiscard]] std::size_t getTotalBlocks() const { return m_blockCount; }

private:
    std::size_t m_blockSize;
    std::size_t m_blockCount;
    std::size_t m_usedBlocks{0};
    std::vector<char> m_memoryBuffer;
    void* m_freeListHeader{nullptr};
    mutable std::mutex m_mutex;
};

class MemoryManager {
public:
    static MemoryManager& instance();

    void* allocateSmall(std::size_t size);
    void deallocateSmall(void* ptr, std::size_t size);

private:
    MemoryManager();
    MemoryPool m_pool64;
    MemoryPool m_pool256;
    MemoryPool m_pool1024;
};

} // namespace nexus::core

#endif // NEXUS_MEMORY_MANAGER_HPP
