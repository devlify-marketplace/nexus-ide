import { useNotificationStore } from '../store/useNotificationStore';

export class NotificationService {
  public static info(title: string, message?: string, options?: { duration?: number; action?: { label: string; handler: () => void } }): string {
    return useNotificationStore.getState().addNotification({
      kind: 'info',
      title,
      message,
      duration: options?.duration ?? 4000,
      action: options?.action,
    });
  }

  public static success(title: string, message?: string, options?: { duration?: number; action?: { label: string; handler: () => void } }): string {
    return useNotificationStore.getState().addNotification({
      kind: 'success',
      title,
      message,
      duration: options?.duration ?? 4000,
      action: options?.action,
    });
  }

  public static warning(title: string, message?: string, options?: { duration?: number; action?: { label: string; handler: () => void } }): string {
    return useNotificationStore.getState().addNotification({
      kind: 'warning',
      title,
      message,
      duration: options?.duration ?? 6000,
      action: options?.action,
    });
  }

  public static error(title: string, message?: string, options?: { duration?: number; action?: { label: string; handler: () => void } }): string {
    return useNotificationStore.getState().addNotification({
      kind: 'error',
      title,
      message,
      duration: options?.duration ?? 0, // 0 means do not auto-dismiss error notifications
      action: options?.action,
    });
  }

  public static dismiss(id: string): void {
    useNotificationStore.getState().dismissNotification(id);
  }

  public static clear(): void {
    useNotificationStore.getState().clearAll();
  }
}
