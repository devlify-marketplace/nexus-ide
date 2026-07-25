/**
 * @nexus/plugins — SDK: Notifications API
 */

import type { PermissionEngine } from '../permissions/permission-engine';

export type NotificationSeverity = 'info' | 'warning' | 'error' | 'success';

export interface INotification {
  message: string;
  severity?: NotificationSeverity;
  title?: string;
  /** Duration in ms (0 = sticky) */
  duration?: number;
  actions?: INotificationAction[];
}

export interface INotificationAction {
  label: string;
  handler: () => void;
}

export interface INotificationsAPI {
  show(notification: INotification): void;
  info(message: string, duration?: number): void;
  warn(message: string, duration?: number): void;
  error(message: string, duration?: number): void;
  success(message: string, duration?: number): void;
}

export class NotificationsAPIImpl implements INotificationsAPI {
  private readonly _pluginId: string;
  private readonly _permissions: PermissionEngine;

  constructor(pluginId: string, permissions: PermissionEngine) {
    this._pluginId = pluginId;
    this._permissions = permissions;
  }

  private _guard(): void {
    if (!this._permissions.check(this._pluginId, 'notifications.send')) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: notifications.send`);
    }
  }

  show(notification: INotification): void {
    this._guard();
    // Delegates to host notification bus at runtime
    void notification;
  }

  info(message: string, duration = 5000): void {
    this.show({ message, severity: 'info', duration });
  }

  warn(message: string, duration = 8000): void {
    this.show({ message, severity: 'warning', duration });
  }

  error(message: string, duration = 0): void {
    this.show({ message, severity: 'error', duration });
  }

  success(message: string, duration = 4000): void {
    this.show({ message, severity: 'success', duration });
  }
}
