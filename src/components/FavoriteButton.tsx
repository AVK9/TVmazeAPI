import { useFavorites } from '../hooks/useFavorites';
import type { Show } from '../types/tvmaze';

export default function FavoriteButton({ show }: { show: Show }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(show.id);

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(show)}
      aria-pressed={active}
      aria-label={active ? 'Прибрати з улюбленого' : 'Додати в улюблене'}
      title={active ? 'Прибрати з улюбленого' : 'Додати в улюблене'}
      className={`absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition
        ${active ? 'bg-rose-600/90 text-white' : 'bg-black/50 text-white hover:bg-black/70'}`}
    >
      <span className="text-lg leading-none">{active ? '♥' : '♡'}</span>
    </button>
  );
}
