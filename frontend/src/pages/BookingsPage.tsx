import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Booking } from '../types';
import { BookingItem } from '../components/BookingItem';
import { Toast, type Notice } from '../components/Toast';

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const load = () => api.myBookings().then(setBookings).catch((err) => setNotice({ kind: 'error', text: err.message }));
  useEffect(() => { load(); }, []);

  async function cancel(id: number) {
    if (!window.confirm('Cancel this booking? The seats will be released.')) return;
    try {
      await api.cancelBooking(id);
      setNotice({ kind: 'ok', text: 'Booking cancelled.' });
      load();
    } catch (err) {
      setNotice({ kind: 'error', text: (err as Error).message });
    }
  }

  return (
    <>
      <h1 className="font-display text-4xl">My bookings</h1>
      <p className="mt-1 text-muted">Your tickets, newest first.</p>
      <ul className="mt-8 space-y-4">
        {bookings === null && <p className="text-muted">Loading…</p>}
        {bookings?.length === 0 && (
          <p className="rounded-xl border border-dashed border-line p-8 text-center text-muted">You haven't booked anything yet.</p>
        )}
        {bookings?.map((b) => <BookingItem key={b.id} booking={b} onCancel={cancel} />)}
      </ul>
      <Toast notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
