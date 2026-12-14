export default function ErrorMessage({ message }: { message: string }) {
  return (
    <div
      className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger"
      role="alert"
    >
      <span className="mr-1">⚠️</span>
      {message}
    </div>
  );
}
