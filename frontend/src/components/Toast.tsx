export type Notice = { kind: 'ok' | 'error'; text: string } | null;

export function Toast({ notice, onClose }: { notice: Notice; onClose: () => void }) {
  if (!notice) return null;
  return (
    <div role="status" className={`fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg px-4 py-3 text-sm shadow-lg ${notice.kind === 'ok' ? 'bg-ink text-paper' : 'bg-stamp text-white'}`}>
      {notice.text}
      <button onClick={onClose} aria-label="Close" className="opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}
