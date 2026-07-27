#include "nexus/collab/crdt_engine.hpp"
#include <iostream>
#include <cassert>

using namespace nexus::collab;

int main() {
    std::cout << "=== Nexus IDE Milestone 207: Real-Time CRDT Yjs Engine Test ===" << std::endl;

    CrdtEngine engine;

    std::cout << "[1/3] Initializing Collaborative Session Room..." << std::endl;
    bool created = engine.createSessionRoom("room-rust-app", "Sadiq");
    assert(created);

    PeerSession peer2;
    peer2.peerId = "peer-02";
    peer2.username = "Alex";
    peer2.cursorColor = "#4ade80";
    engine.joinSessionRoom("room-rust-app", peer2);

    auto peers = engine.getActivePeers("room-rust-app");
    assert(peers.size() == 2);
    std::cout << " -> Active Collaborative Peers: " << peers.size() << " (Host: Sadiq, Peer: Alex)" << std::endl;

    std::cout << "\n[2/3] Executing Concurrent CRDT Deltas..." << std::endl;
    auto delta1 = engine.applyLocalEdit("room-rust-app", "host-01", 38, "fn main() {}\n", 0);
    assert(delta1.clockSequence == 1);

    std::cout << " -> Document Content After Delta 1:\n" << engine.getDocumentContent("room-rust-app") << std::endl;

    std::cout << "\n[3/3] Merging Peer CRDT Deltas..." << std::endl;
    CrdtDelta peerDelta;
    peerDelta.sessionRoomId = "room-rust-app";
    peerDelta.peerId = "peer-02";
    peerDelta.position = 51;
    peerDelta.insertedText = "// Concurrent peer edit\n";
    peerDelta.deletedLength = 0;
    peerDelta.clockSequence = 2;

    bool merged = engine.mergeRemoteDelta(peerDelta);
    assert(merged);
    std::cout << " -> Document Content After Merged Peer Delta:\n" << engine.getDocumentContent("room-rust-app") << std::endl;

    std::cout << "============================================================" << std::endl;
    std::cout << "MILESTONE 207: REAL-TIME CRDT ENGINE PASSED! ✅" << std::endl;
    std::cout << "============================================================" << std::endl;

    return 0;
}
