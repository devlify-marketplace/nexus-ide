/**
 * @nexus/cloud — Cloud Subsystem Orchestrator Service
 *
 * Initializes all underlying managers and exposes clean public service APIs.
 */

import { AuthManager } from '../authentication/auth-manager';
import { AuthzManager } from '../authorization/authz-manager';
import { CloudStorageManager } from '../storage/cloud-storage-manager';
import { SyncManager } from '../sync/sync-manager';
import { PresenceManager } from '../presence/presence-manager';
import { CloudWorkspaceManager } from '../workspace/workspace-manager';
import { SharingManager } from '../sharing/sharing-manager';
import { SessionRecorder } from '../sessions/session-recorder';
import { RemoteConnector } from '../remote/remote-connector';
import { CollaborationManager } from '../collaboration/collaboration-manager';
import { Deployer } from '../deployment/deployer';
import { NetworkManager } from '../networking/network-manager';
import { MonitoringService } from '../monitoring/monitoring-service';
import { AnalyticsService } from '../analytics/analytics-service';

// Services
import { AuthenticationService } from './auth-service';
import { AuthorizationService } from './authz-service';
import { StorageService } from './storage-service';
import { SynchronizationService } from './sync-service';
import { PresenceService } from './presence-service';
import { CloudWorkspaceService } from './cloud-workspace-service';
import { SharingService } from './sharing-service';
import { SessionService } from './session-service';
import { RemoteDevelopmentService } from './remote-dev-service';
import { CollaborationService } from './collaboration-service';

export class CloudService {
  // Underlying managers
  public readonly authManager: AuthManager;
  public readonly authzManager: AuthzManager;
  public readonly storageManager: CloudStorageManager;
  public readonly syncManager: SyncManager;
  public readonly presenceManager: PresenceManager;
  public readonly workspaceManager: CloudWorkspaceManager;
  public readonly sharingManager: SharingManager;
  public readonly sessionRecorder: SessionRecorder;
  public readonly remoteConnector: RemoteConnector;
  public readonly collaborationManager: CollaborationManager;
  public readonly deployer: Deployer;
  public readonly networkManager: NetworkManager;

  // Public services
  public readonly auth: AuthenticationService;
  public readonly authz: AuthorizationService;
  public readonly storage: StorageService;
  public readonly sync: SynchronizationService;
  public readonly presence: PresenceService;
  public readonly workspace: CloudWorkspaceService;
  public readonly sharing: SharingService;
  public readonly session: SessionService;
  public readonly remoteDev: RemoteDevelopmentService;
  public readonly collaboration: CollaborationService;
  public readonly monitoring: MonitoringService;
  public readonly analytics: AnalyticsService;

  constructor(options: { storagePath: string; workspacesPath: string }) {
    // 1. Instantiate managers
    this.authManager = new AuthManager();
    this.authzManager = new AuthzManager();
    this.storageManager = new CloudStorageManager(options.storagePath);
    this.syncManager = new SyncManager();
    this.presenceManager = new PresenceManager();
    this.workspaceManager = new CloudWorkspaceManager(options.workspacesPath, this.storageManager);
    this.sharingManager = new SharingManager();
    this.sessionRecorder = new SessionRecorder();
    this.remoteConnector = new RemoteConnector();
    this.collaborationManager = new CollaborationManager();
    this.deployer = new Deployer();
    this.networkManager = new NetworkManager();

    // 2. Instantiate services
    this.auth = new AuthenticationService(this.authManager);
    this.authz = new AuthorizationService(this.authzManager);
    this.storage = new StorageService(this.storageManager);
    this.sync = new SynchronizationService(this.syncManager);
    this.presence = new PresenceService(this.presenceManager);
    this.workspace = new CloudWorkspaceService(this.workspaceManager);
    this.sharing = new SharingService(this.sharingManager);
    this.session = new SessionService(this.sessionRecorder);
    this.remoteDev = new RemoteDevelopmentService(this.remoteConnector);
    this.collaboration = new CollaborationService(this.collaborationManager);
    this.monitoring = new MonitoringService();
    this.analytics = new AnalyticsService();
  }
}
