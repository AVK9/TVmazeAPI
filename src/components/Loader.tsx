export default function Loader({ label = 'Завантаження…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-8 text-fg-muted" role="status">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-border-strong border-t-accent" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
