/**
 * @nexus/cloud — Network Connections Manager
 *
 * Simulates WebRTC peer connections, WebSocket connections,
 * and connection latencies for remote developer sessions.
 */

import { CloudLogger } from '../utils/logger';

export interface WebRTCPeer {
  peerId: string;
  stream: boolean;
  status: 'connecting' | 'connected' | 'disconnected';
}

export class NetworkManager {
  private readonly _logger = new CloudLogger('NetworkManager');
  private readonly _webSockets = new Map<string, 'open' | 'closed'>(); // connectionId -> status
  private readonly _webrtcPeers = new Map<string, Map<string, WebRTCPeer>>(); // workspaceId -> (peerId -> Peer)

  /** Open a virtual secure websocket connection channel */
  openSocketConnection(connectionId: string): void {
    this._webSockets.set(connectionId, 'open');
    this._logger.info(`WebSocket connection ${connectionId} opened`);
  }

  closeSocketConnection(connectionId: string): void {
    this._webSockets.set(connectionId, 'closed');
    this._logger.info(`WebSocket connection ${connectionId} closed`);
  }

  isSocketOpen(connectionId: string): boolean {
    return this._webSockets.get(connectionId) === 'open';
  }

  /** WebRTC audio voice signaling loop */
  createWebRTCPeerConnection(workspaceId: string, peerId: string): WebRTCPeer {
    let peers = this._webrtcPeers.get(workspaceId);
    if (!peers) {
      peers = new Map();
      this._webrtcPeers.set(workspaceId, peers);
    }

    const peer: WebRTCPeer = {
      peerId,
      stream: true,
      status: 'connected',
    };

    peers.set(peerId, peer);
    this._logger.info(`WebRTC voice peer channel ${peerId} established for workspace ${workspaceId}`);
    return peer;
  }

  getWebRTCPeers(workspaceId: string): WebRTCPeer[] {
    const peers = this._webrtcPeers.get(workspaceId);
    if (!peers) return [];
    return Array.from(peers.values());
  }

  removeWebRTCPeerConnection(workspaceId: string, peerId: string): void {
    const peers = this._webrtcPeers.get(workspaceId);
    if (peers) {
      peers.delete(peerId);
      this._logger.info(`WebRTC voice peer channel ${peerId} closed`);
    }
  }
}
