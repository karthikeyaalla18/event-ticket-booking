import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { CATEGORIES, type EventItem } from '../types';
import { EventCard } from '../components/EventCard';
import { Toast, type Notice } from '../components/Toast';
import { rupees } from '../format';

const emptyFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };
const field = 'rounded-lg border border-line bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none';

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice>(null);

  const load = useCallback(async (f = filters) => {
    setLoading(true);
    try {
      const params = {
        ...f,
        from: f.from ? new Date(f.from).toISOString() : '',
        to: f.to ? new Date(`${f.to}T23:59:59`).toISOString() : '',
      };
      const hasFilter = Object.values(f).some(Boolean);
      setEvents(hasFilter ? await api.searchEvents(params) : await api.listEvents());
    } catch (err) {
      setNotice({ kind: 'error', text: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(emptyFilters); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function book(eventId: number, tickets: number) {
    try {
      const b = await api.book(eventId, tickets);
      setNotice({ kind: 'ok', text: `Booked ${b.tickets} ticket${b.tickets > 1 ? 's' : ''} for ${rupees(b.totalPrice)}.` });
      load();
    } catch (err) {
      setNotice({ kind: 'error', text: (err as Error).message });
    }
  }

  const set = (key: keyof typeof emptyFilters) => (e: { target: { value: string } }) =>
    setFilters({ ...filters, [key]: e.target.value });

  return (
    <>
      <h1 className="font-display text-4xl">What's on</h1>
      <p className="mt-1 text-muted">Upcoming events around you.</p>

      <form
        onSubmit={(e) => { e.preventDefault(); load(); }}
        className="mt-6 grid gap-2 rounded-xl border border-line bg-white/60 p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input className={field} placeholder="Event name" value={filters.name} onChange={set('name')} aria-label="Search by name" />
        <input className={field} placeholder="Venue" value={filters.venue} onChange={set('venue')} aria-label="Search by venue" />
        <select className={field} value={filters.category} onChange={set('category')} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="flex gap-2">
          <input className={`${field} w-full`} type="number" min={0} placeholder="Min ₹" value={filters.minPrice} onChange={set('minPrice')} aria-label="Minimum price" />
          <input className={`${field} w-full`} type="number" min={0} placeholder="Max ₹" value={filters.maxPrice} onChange={set('maxPrice')} aria-label="Maximum price" />
        </div>
        <label className="flex items-center gap-2 text-xs text-muted">From
          <input className={`${field} w-full`} type="date" value={filters.from} onChange={set('from')} />
        </label>
        <label className="flex items-center gap-2 text-xs text-muted">To
          <input className={`${field} w-full`} type="date" value={filters.to} onChange={set('to')} />
        </label>
        <button className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-stamp">Search</button>
        <button type="button" onClick={() => { setFilters(emptyFilters); load(emptyFilters); }} className="rounded-lg border border-line px-4 py-2 text-sm hover:bg-line/50">
          Clear
        </button>
      </form>

      <section className="mt-8 space-y-4">
        {loading && <p className="text-muted">Loading events…</p>}
        {!loading && events.length === 0 && (
          <p className="rounded-xl border border-dashed border-line p-8 text-center text-muted">No events match your search.</p>
        )}
        {events.map((e) => <EventCard key={e.id} event={e} onBook={book} />)}
      </section>
      <Toast notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
