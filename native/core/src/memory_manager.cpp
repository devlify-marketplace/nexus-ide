#include "nexus/memory_manager.hpp"
#include <cstdlib>
#include <new>

namespace nexus::core {

struct FreeNode {
    FreeNode* next;
};

MemoryPool::MemoryPool(std::size_t blockSize, std::size_t blockCount)
    : m_blockSize(blockSize < sizeof(FreeNode) ? sizeof(FreeNode) : blockSize),
      m_blockCount(blockCount),
      m_memoryBuffer(m_blockSize * m_blockCount) {
    char* start = m_memoryBuffer.data();
    for (std::size_t i = 0; i < m_blockCount - 1; ++i) {
        auto* curr = reinterpret_cast<FreeNode*>(start + i * m_blockSize);
        auto* next = reinterpret_cast<FreeNode*>(start + (i + 1) * m_blockSize);
        curr->next = next;
    }
    reinterpret_cast<FreeNode*>(start + (m_blockCount - 1) * m_blockSize)->next = nullptr;
    m_freeListHeader = start;
}

MemoryPool::~MemoryPool() = default;

void* MemoryPool::allocate() {
    std::lock_guard<std::mutex> lock(m_mutex);
    if (!m_freeListHeader) {
        throw std::bad_alloc();
    }
    auto* node = static_cast<FreeNode*>(m_freeListHeader);
    m_freeListHeader = node->next;
    m_usedBlocks++;
    return node;
}

void MemoryPool::deallocate(void* ptr) {
    if (!ptr) return;
    std::lock_guard<std::mutex> lock(m_mutex);
    auto* node = static_cast<FreeNode*>(ptr);
    node->next = static_cast<FreeNode*>(m_freeListHeader);
    m_freeListHeader = node;
    m_usedBlocks--;
}

MemoryManager& MemoryManager::instance() {
    static MemoryManager inst;
    return inst;
}

MemoryManager::MemoryManager()
    : m_pool64(64, 10000),
      m_pool256(256, 5000),
      m_pool1024(1024, 2000) {}

void* MemoryManager::allocateSmall(std::size_t size) {
    if (size <= 64) return m_pool64.allocate();
    if (size <= 256) return m_pool256.allocate();
    if (size <= 1024) return m_pool1024.allocate();
    return std::malloc(size);
}

void MemoryManager::deallocateSmall(void* ptr, std::size_t size) {
    if (!ptr) return;
    if (size <= 64) return m_pool64.deallocate(ptr);
    if (size <= 256) return m_pool256.deallocate(ptr);
    if (size <= 1024) return m_pool1024.deallocate(ptr);
    std::free(ptr);
}

} // namespace nexus::core
