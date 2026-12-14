export type SearchMode = 'name' | 'actor';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  mode: SearchMode;
  onModeChange: (mode: SearchMode) => void;
  onSubmit: () => void;
}

const MODES: { value: SearchMode; label: string }[] = [
  { value: 'name', label: 'За назвою' },
  { value: 'actor', label: 'За актором' },
];

export default function SearchBar({ value, onChange, mode, onModeChange, onSubmit }: SearchBarProps) {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={mode === 'actor' ? 'Ім’я актора…' : 'Назва серіалу…'}
          aria-label="Поле пошуку"
          className="w-full rounded-lg border border-slate-600/70 bg-slate-800 px-4 py-2 pr-10 text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Очистити пошук"
            className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-700 hover:text-slate-100"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex gap-2" role="group" aria-label="Режим пошуку">
        {MODES.map((m) => {
          const active = m.value === mode;
          return (
            <button
              key={m.value}
              type="button"
              aria-pressed={active}
              onClick={() => onModeChange(m.value)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                active
                  ? 'border-sky-400 bg-sky-500/10 text-sky-300'
                  : 'border-slate-600 bg-slate-800 text-slate-100 hover:border-sky-400 hover:text-sky-300'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>
    </form>
  );
}
