import { useTheme } from '../hooks/useTheme';
import type { Theme } from '../context/ThemeContext';

interface Option {
  value: Theme;
  label: string;
  icon: React.ReactNode;
}

const OPTIONS: Option[] = [
  {
    value: 'light',
    label: 'Світла тема',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    ),
  },
  {
    value: 'dark',
    label: 'Темна тема',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    ),
  },
  {
    value: 'system',
    label: 'Системна тема',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
  },
];

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Перемикач теми"
      className="inline-flex items-center gap-1 rounded-full border border-border bg-surface/60 p-1"
    >
      {OPTIONS.map((opt) => {
        const active = theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-label={opt.label}
            aria-pressed={active}
            title={opt.label}
            onClick={(e) => {
              // Anchor the reveal to the pointer; for keyboard activation
              // (detail === 0) use the button's center instead.
              const rect = e.currentTarget.getBoundingClientRect();
              const origin =
                e.detail === 0
                  ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
                  : { x: e.clientX, y: e.clientY };
              setTheme(opt.value, origin);
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              active
                ? 'bg-accent/15 text-accent'
                : 'text-fg-muted hover:bg-surface-muted hover:text-fg'
            }`}
          >
            {opt.icon}
          </button>
        );
      })}
    </div>
  );
}
