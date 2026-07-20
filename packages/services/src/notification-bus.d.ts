/**
 * @nexus/services — Notification Bus
 *
 * Application-level notification and toast system.
 * Decouples notification production from display logic.
 */
import { TypedEventEmitter } from '@nexus/shared';
import type { Severity } from '@nexus/shared';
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
    'notification:removed': string;
    'notification:cleared': void;
};
export declare class NotificationBus extends TypedEventEmitter<NotificationBusEvents> {
    private readonly _log;
    private _notifications;
    constructor();
    /** Posts a new notification. Returns the notification ID. */
    post(kind: NotificationKind, title: string, options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>): string;
    info(title: string, options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>): string;
    success(title: string, options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>): string;
    warning(title: string, options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>): string;
    error(title: string, options?: Omit<INotification, 'id' | 'kind' | 'title' | 'timestamp'>): string;
    /** Dismisses a notification by ID. */
    dismiss(id: string): void;
    /** Clears all notifications. */
    clear(): void;
    /** Returns all current notifications. */
    getAll(): INotification[];
    /** Maps Severity to NotificationKind. */
    postFromSeverity(severity: Severity, title: string, message?: string): string;
}
export {};
//# sourceMappingURL=notification-bus.d.ts.map