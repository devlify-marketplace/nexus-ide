"use strict";
/**
 * @nexus/services — Notification Bus
 *
 * Application-level notification and toast system.
 * Decouples notification production from display logic.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationBus = void 0;
const shared_1 = require("@nexus/shared");
const logger_1 = require("./logger");
// ─── Notification Bus ─────────────────────────────────────────────────────────
class NotificationBus extends shared_1.TypedEventEmitter {
    _log;
    _notifications = new Map();
    constructor() {
        super();
        this._log = logger_1.Logger.create('NotificationBus');
    }
    /** Posts a new notification. Returns the notification ID. */
    post(kind, title, options) {
        const notification = {
            id: (0, shared_1.generateId)('notif'),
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
    info(title, options) {
        return this.post('info', title, { duration: 5000, ...options });
    }
    success(title, options) {
        return this.post('success', title, { duration: 4000, ...options });
    }
    warning(title, options) {
        return this.post('warning', title, { duration: 8000, ...options });
    }
    error(title, options) {
        return this.post('error', title, options);
    }
    /** Dismisses a notification by ID. */
    dismiss(id) {
        if (this._notifications.delete(id)) {
            this.emit('notification:removed', id);
        }
    }
    /** Clears all notifications. */
    clear() {
        this._notifications.clear();
        this.emit('notification:cleared');
    }
    /** Returns all current notifications. */
    getAll() {
        return [...this._notifications.values()];
    }
    /** Maps Severity to NotificationKind. */
    postFromSeverity(severity, title, message) {
        const kindMap = {
            0: 'info', // Trace
            1: 'info', // Debug
            2: 'info', // Info
            3: 'warning', // Warning
            4: 'error', // Error
            5: 'error', // Critical
        };
        return this.post(kindMap[severity] ?? 'info', title, { message });
    }
}
exports.NotificationBus = NotificationBus;
//# sourceMappingURL=notification-bus.js.map