import { useState, useEffect } from 'react';
import { useColorScheme as useNativeColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppTheme = 'light' | 'dark' | 'system';

let globalThemeState: AppTheme = 'system';
const listeners = new Set<() => void>();

export const setGlobalTheme = (theme: AppTheme) => {
  globalThemeState = theme;
  AsyncStorage.setItem('app-theme', theme).catch(console.error);
  listeners.forEach(l => l());
};

// Initialize asynchronously, firing updates once resolved!
AsyncStorage.getItem('app-theme').then((stored) => {
    if (stored && (stored === 'light' || stored === 'dark' || stored === 'system')) {
        globalThemeState = stored as AppTheme;
        listeners.forEach(l => l());
    }
}).catch(console.error);

export function useColorScheme() {
    const systemTheme = useNativeColorScheme();
    const [themePref, setThemePref] = useState<AppTheme>(globalThemeState);

    useEffect(() => {
        const listener = () => setThemePref(globalThemeState);
        listeners.add(listener);
        // Force hydration in case state drifted during mount
        setThemePref(globalThemeState); 
        return () => { listeners.delete(listener); }
    }, []);

    if (themePref === 'system') return systemTheme;
    return themePref;
}

export function useThemePref() {
    const [themePref, setThemePref] = useState<AppTheme>(globalThemeState);

    useEffect(() => {
        const listener = () => setThemePref(globalThemeState);
        listeners.add(listener);
        return () => { listeners.delete(listener); }
    }, []);
    
    return themePref;
}
