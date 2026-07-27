#include "nexus/collab/crdt_engine.hpp"
#include <unordered_map>
#include <iostream>

namespace nexus::collab {

class CrdtEngine::Impl {
public:
    std::unordered_map<std::string, std::string> documents_;
    std::unordered_map<std::string, std::vector<PeerSession>> roomPeers_;
    std::unordered_map<std::string, size_t> sequenceClocks_;

    Impl() = default;
};

CrdtEngine::CrdtEngine() : impl_(std::make_unique<Impl>()) {}
CrdtEngine::~CrdtEngine() = default;

bool CrdtEngine::createSessionRoom(const std::string& roomId, const std::string& hostUsername) {
    impl_->documents_[roomId] = "// Real-Time Collaborative Workspace\n";
    impl_->sequenceClocks_[roomId] = 0;

    PeerSession host;
    host.peerId = "host-01";
    host.username = hostUsername;
    host.cursorColor = "#38bdf8";

    impl_->roomPeers_[roomId].push_back(host);
    return true;
}

bool CrdtEngine::joinSessionRoom(const std::string& roomId, const PeerSession& peer) {
    if (impl_->documents_.find(roomId) != impl_->documents_.end()) {
        impl_->roomPeers_[roomId].push_back(peer);
        return true;
    }
    return false;
}

CrdtDelta CrdtEngine::applyLocalEdit(const std::string& roomId, const std::string& peerId, size_t pos, const std::string& text, size_t delLen) {
    CrdtDelta delta;
    delta.sessionRoomId = roomId;
    delta.peerId = peerId;
    delta.position = pos;
    delta.insertedText = text;
    delta.deletedLength = delLen;
    delta.clockSequence = ++impl_->sequenceClocks_[roomId];

    mergeRemoteDelta(delta);
    return delta;
}

bool CrdtEngine::mergeRemoteDelta(const CrdtDelta& delta) {
    auto it = impl_->documents_.find(delta.sessionRoomId);
    if (it != impl_->documents_.end()) {
        if (delta.deletedLength > 0 && delta.position < it->second.size()) {
            it->second.erase(delta.position, delta.deletedLength);
        }
        if (!delta.insertedText.empty()) {
            if (delta.position <= it->second.size()) {
                it->second.insert(delta.position, delta.insertedText);
            } else {
                it->second += delta.insertedText;
            }
        }
        return true;
    }
    return false;
}

std::vector<PeerSession> CrdtEngine::getActivePeers(const std::string& roomId) const {
    auto it = impl_->roomPeers_.find(roomId);
    if (it != impl_->roomPeers_.end()) {
        return it->second;
    }
    return {};
}

std::string CrdtEngine::getDocumentContent(const std::string& roomId) const {
    auto it = impl_->documents_.find(roomId);
    if (it != impl_->documents_.end()) {
        return it->second;
    }
    return "";
}

} // namespace nexus::collab
