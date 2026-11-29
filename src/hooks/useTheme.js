import { useEffect, useState } from 'react';
import { syncNativeStatusBar } from '../services/nativeBridge.js';

const THEME_KEY = 'aquabest-theme-v1';

function readInitialTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage issues
  }
  return 'light';
}

export function applyThemeToDocument(theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#010409' : '#ffffff');
  syncNativeStatusBar(theme);
}

export function useTheme() {
  const [theme, setTheme] = useState(readInitialTheme);

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    const onThemeSync = (e) => {
      if (e.detail === 'dark' || e.detail === 'light') setTheme(e.detail);
    };
    window.addEventListener('aquabest:theme', onThemeSync);
    return () => window.removeEventListener('aquabest:theme', onThemeSync);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    window.dispatchEvent(new CustomEvent('aquabest:theme', { detail: next }));
  };

  return { theme, isDark: theme === 'dark', setTheme, toggleTheme };
}
