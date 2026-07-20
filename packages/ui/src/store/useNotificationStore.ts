import { create } from 'zustand';

export interface INotificationItem {
  id: string;
  kind: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    handler: () => void;
  };
}

export interface INotificationStore {
  notifications: INotificationItem[];
  addNotification: (n: Omit<INotificationItem, 'id'>) => string;
  dismissNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<INotificationStore>((set) => ({
  notifications: [],
  addNotification: (n) => {
    const id = Math.random().toString(36).substring(7);
    set((state) => ({
      notifications: [...state.notifications, { ...n, id }],
    }));
    if (n.duration && n.duration > 0) {
      setTimeout(() => {
        set((state) => ({
          notifications: state.notifications.filter((x) => x.id !== id),
        }));
      }, n.duration);
    }
    return id;
  },
  dismissNotification: (id) => set((state) => ({
    notifications: state.notifications.filter((x) => x.id !== id),
  })),
  clearAll: () => set({ notifications: [] }),
}));
