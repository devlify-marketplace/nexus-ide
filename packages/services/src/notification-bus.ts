/**
 * @nexus/services — Notification Bus
 *
 * Application-level notification and toast system.
 * Decouples notification production from display logic.
 */

import { TypedEventEmitter, generateId } from '@nexus/shared';
import type { Severity } from '@nexus/shared';
import type { ILogger } from './logger';
import { Logger } from './logger';

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotificationKind = 'info' | 'success' | 'warning' | 'error';

export interface INotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message?: string;
  /** Duration in ms. If undefined, notification must be dismissed manually. */
  duration?: number;
  /** Optional action button. */
  action?: {
    label: string;
    handler: () => void;
  };
  timestamp: number;
}

type NotificationBusEvents = {
  'notification:added': INotification;
  'notification:removed': string; // notification ID
  'notification:cleared': void;
};

// ─── Notification Bus ─────────────────────────────────────────────────────────

export class NotificationBus extends TypedEventEmitter<NotificationBusEvents> {
  private readonly _log: ILogger;
  private _notifications: Map<string, INotification> = new Map();

  constructor() {
    super();
    this._log = Logger.create('NotificationBus');
  }

  /** Posts a new notification. Returns the notification ID. */
  public post(
    kind: NotificationKind,
    title: string,
    options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>
  ): string {
    const notification: INotification = {
      id: generateId('notif'),
      kind,
      title,
      timestamp: Date.now(),
      ...options,
    };

    this._notifications.set(notification.id, notification);
    this._log.debug('Notification posted', { id: notification.id, kind, title });
    this.emit('notification:added', notification);

    if (notification.duration !== undefined) {
      setTimeout(() => this.dismiss(notification.id), notification.duration);
    }

    return notification.id;
  }

  public info(title: string, options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>): string {
    return this.post('info', title, { duration: 5000, ...options });
  }

  public success(title: string, options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>): string {
    return this.post('success', title, { duration: 4000, ...options });
  }

  public warning(title: string, options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>): string {
    return this.post('warning', title, { duration: 8000, ...options });
  }

  public error(title: string, options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>): string {
    return this.post('error', title, options);
  }

  /** Dismisses a notification by ID. */
  public dismiss(id: string): void {
    if (this._notifications.delete(id)) {
      this.emit('notification:removed', id);
    }
  }

  /** Clears all notifications. */
  public clear(): void {
    this._notifications.clear();
    this.emit('notification:cleared');
  }

  /** Returns all current notifications. */
  public getAll(): INotification[] {
    return [...this._notifications.values()];
  }

  /** Maps Severity to NotificationKind. */
  public postFromSeverity(severity: Severity, title: string, message?: string): string {
    const kindMap: Record<number, NotificationKind> = {
      0: 'info',    // Trace
      1: 'info',    // Debug
      2: 'info',    // Info
      3: 'warning', // Warning
      4: 'error',   // Error
      5: 'error',   // Critical
    };
    return this.post(kindMap[severity] ?? 'info', title, { message });
  }
}
