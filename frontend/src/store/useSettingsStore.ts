import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
    notifications: boolean;
    theme: 'dark' | 'light' | 'cyberpunk';
    alertThreshold: number;
    setNotifications: (enabled: boolean) => void;
    setTheme: (theme: 'dark' | 'light' | 'cyberpunk') => void;
    setAlertThreshold: (threshold: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            notifications: true,
            theme: 'dark',
            alertThreshold: 100,
            setNotifications: (notifications) => set({ notifications }),
            setTheme: (theme) => set({ theme }),
            setAlertThreshold: (alertThreshold) => set({ alertThreshold }),
        }),
        {
            name: 'deriverse-settings',
        }
    )
);
