#ifndef NEXUS_COLLAB_CRDT_ENGINE_HPP
#define NEXUS_COLLAB_CRDT_ENGINE_HPP

#include <string>
#include <vector>
#include <memory>

namespace nexus::collab {

struct PeerSession {
    std::string peerId;
    std::string username;
    std::string cursorColor;
    size_t activeLine{0};
    size_t activeColumn{0};
};

struct CrdtDelta {
    std::string sessionRoomId;
    std::string peerId;
    size_t clockSequence{0};
    size_t position{0};
    std::string insertedText;
    size_t deletedLength{0};
};

class CrdtEngine {
public:
    CrdtEngine();
    ~CrdtEngine();

    bool createSessionRoom(const std::string& roomId, const std::string& hostUsername);
    bool joinSessionRoom(const std::string& roomId, const PeerSession& peer);
    
    CrdtDelta applyLocalEdit(const std::string& roomId, const std::string& peerId, size_t pos, const std::string& text, size_t delLen);
    bool mergeRemoteDelta(const CrdtDelta& delta);

    std::vector<PeerSession> getActivePeers(const std::string& roomId) const;
    std::string getDocumentContent(const std::string& roomId) const;

private:
    class Impl;
    std::unique_ptr<Impl> impl_;
};

} // namespace nexus::collab

#endif // NEXUS_COLLAB_CRDT_ENGINE_HPP
