import { FiMoon, FiSun } from 'react-icons/fi';
import { useTheme } from '../hooks/useTheme.js';
import { triggerHaptic } from '../services/nativeBridge.js';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      className={'ab-theme-toggle ' + className}
      onClick={() => {
        triggerHaptic('light');
        toggleTheme();
      }}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <FiSun size={18} aria-hidden="true" /> : <FiMoon size={18} aria-hidden="true" />}
    </button>
  );
}
