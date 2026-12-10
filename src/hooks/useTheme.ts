import { useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';
const storageKey = 'isofits-theme';
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<() => void>();

function readPreference(): Theme | null {
  try {
    const value = localStorage.getItem(storageKey);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

let preference = readPreference();
const getTheme = (): Theme => preference ?? (systemTheme.matches ? 'dark' : 'light');

function applyTheme() {
  document.documentElement.dataset.theme = getTheme();
  listeners.forEach(listener => listener());
}

// Apply before React renders to avoid flashing the wrong theme on startup.
applyTheme();
systemTheme.addEventListener('change', applyTheme);
window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === null) {
    preference = readPreference();
    applyTheme();
  }
});

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme);

  const toggleTheme = () => {
    preference = getTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(storageKey, preference);
    } catch {
      // The toggle still works when browser storage is unavailable.
    }
    applyTheme();
  };

  return { theme, toggleTheme };
}
