import type { Booking } from '../types';
import { hasStarted, rupees, when } from '../format';

interface Props {
  booking: Booking;
  onCancel: (bookingId: number) => void;
}

export function BookingItem({ booking, onCancel }: Props) {
  const event = booking.event;
  const cancelled = booking.status === 'cancelled';
  const canCancel = !cancelled && !!event && !hasStarted(event.startsAt);

  return (
    <li className={`ticket flex items-center justify-between gap-4 rounded-xl border border-line bg-white p-5 ${cancelled ? 'opacity-60' : ''}`}>
      <div>
        <h3 className="font-display text-xl">{event?.name ?? 'Deleted event'}</h3>
        {event && <p className="text-sm text-muted">{event.venue} · {when(event.startsAt)}</p>}
        <p className="mt-2 text-sm">
          {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} · {rupees(booking.totalPrice)}
          <span className="ml-2 font-mono text-xs text-muted">booked {when(booking.bookedAt)}</span>
        </p>
      </div>
      <div className="text-right">
        {cancelled ? (
          <span className="inline-block -rotate-6 rounded border-2 border-stamp px-2 py-1 font-mono text-xs uppercase text-stamp">Cancelled</span>
        ) : canCancel ? (
          <button onClick={() => onCancel(booking.id)} className="rounded-lg border border-ink px-3 py-1.5 text-sm font-semibold hover:bg-ink hover:text-paper">
            Cancel
          </button>
        ) : (
          <span className="font-mono text-xs uppercase text-muted">Confirmed</span>
        )}
      </div>
    </li>
  );
}
