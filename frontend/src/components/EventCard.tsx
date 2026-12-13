import { useState } from 'react';
import type { EventItem } from '../types';
import { hasStarted, rupees, when } from '../format';

interface Props {
  event: EventItem;
  onBook: (eventId: number, tickets: number) => void;
}

const categoryColour: Record<EventItem['category'], string> = {
  concert: 'bg-stamp text-white',
  conference: 'bg-ink text-paper',
  sports: 'bg-emerald-700 text-white',
  theatre: 'bg-amber-500 text-ink',
};

export function EventCard({ event, onBook }: Props) {
  const [tickets, setTickets] = useState(1);
  const soldOut = event.seatsAvailable === 0;
  const started = hasStarted(event.startsAt);
  const disabled = soldOut || started;
  const label = started ? 'Already started' : soldOut ? 'Sold out' : 'Book';

  return (
    <article className="ticket flex flex-col overflow-visible rounded-xl border border-line bg-white shadow-sm sm:flex-row">
      <div className="flex-1 p-5">
        <div className="flex items-center gap-2">
          <span className={`rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${categoryColour[event.category]}`}>
            {event.category}
          </span>
          <span className="font-mono text-xs text-muted">{event.code}</span>
        </div>
        <h3 className="mt-3 font-display text-2xl leading-tight">{event.name}</h3>
        <p className="mt-1 text-sm text-muted">{event.venue} · {when(event.startsAt)}</p>
        <p className="mt-3 text-sm">
          <span className={event.seatsAvailable <= 5 && !soldOut ? 'font-semibold text-stamp' : 'text-muted'}>
            {soldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
          </span>
        </p>
      </div>

      <form
        className="flex flex-row items-end gap-3 border-t border-dashed border-line p-5 sm:w-48 sm:flex-col sm:items-stretch sm:border-l sm:border-t-0"
        onSubmit={(e) => {
          e.preventDefault();
          onBook(event.id, tickets);
        }}
      >
        <p className="font-display text-2xl sm:text-right">{rupees(event.price)}</p>
        <label className="flex flex-col text-xs text-muted">
          Tickets
          <input
            type="number"
            min={1}
            max={Math.max(1, event.seatsAvailable)}
            value={tickets}
            disabled={disabled}
            onChange={(e) => setTickets(Number(e.target.value))}
            className="mt-1 w-20 rounded border border-line px-2 py-1 text-base text-ink sm:w-full"
          />
        </label>
        <button
          type="submit"
          disabled={disabled}
          className="rounded-lg bg-ink px-4 py-2 font-semibold text-paper transition hover:bg-stamp disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
        >
          {label}
        </button>
      </form>
    </article>
  );
}
