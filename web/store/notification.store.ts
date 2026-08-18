import { create } from 'zustand';

type Notification = {
  id: string;
  title: string;
  read: boolean;
};

type NotificationState = {
  notifications: Notification[];
  setNotifications: (notifications: Notification[]) => void;
};

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  setNotifications: (notifications) => set({ notifications })
}));
