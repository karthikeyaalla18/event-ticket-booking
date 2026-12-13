import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { CATEGORIES, type EventItem } from '../types';
import { Toast, type Notice } from '../components/Toast';
import { rupees, when } from '../format';

type Draft = Omit<EventItem, 'id' | 'price' | 'seatsAvailable'> & { price: string; seatsAvailable: string };

const blank: Draft = { code: '', name: '', venue: '', category: 'concert', startsAt: '', price: '', seatsAvailable: '' };
const field = 'mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none';

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" in local time.
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [draft, setDraft] = useState<Draft>(blank);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const load = () => api.listEvents().then(setEvents).catch((err) => setNotice({ kind: 'error', text: err.message }));
  useEffect(() => { load(); }, []);

  const fail = (err: unknown) => setNotice({ kind: 'error', text: (err as Error).message });

  async function save(e: FormEvent) {
    e.preventDefault();
    const payload = {
      ...draft,
      startsAt: new Date(draft.startsAt).toISOString(),
      price: Number(draft.price),
      seatsAvailable: Number(draft.seatsAvailable),
    };
    try {
      if (editingId) await api.updateEvent(editingId, payload);
      else await api.createEvent(payload);
      setNotice({ kind: 'ok', text: editingId ? 'Event updated.' : 'Event added.' });
      setDraft(blank);
      setEditingId(null);
      load();
    } catch (err) { fail(err); }
  }

  function edit(ev: EventItem) {
    setEditingId(ev.id);
    setDraft({ ...ev, startsAt: toLocalInput(ev.startsAt), price: String(ev.price), seatsAvailable: String(ev.seatsAvailable) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function remove(ev: EventItem) {
    if (!window.confirm(`Delete "${ev.name}"? This also removes its bookings.`)) return;
    try { await api.deleteEvent(ev.id); setNotice({ kind: 'ok', text: 'Event deleted.' }); load(); } catch (err) { fail(err); }
  }

  async function addSeats(ev: EventItem) {
    const answer = window.prompt(`How many seats to add to "${ev.name}"?`, '50');
    if (!answer) return;
    try { await api.addSeats(ev.id, Number(answer)); setNotice({ kind: 'ok', text: 'Seats added.' }); load(); } catch (err) { fail(err); }
  }

  const set = (key: keyof Draft) => (e: { target: { value: string } }) => setDraft({ ...draft, [key]: e.target.value });

  return (
    <>
      <h1 className="font-display text-4xl">Admin</h1>
      <p className="mt-1 text-muted">Add, edit and remove events.</p>

      <form onSubmit={save} className="mt-6 grid gap-3 rounded-xl border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <h2 className="font-display text-xl sm:col-span-2 lg:col-span-4">{editingId ? 'Edit event' : 'New event'}</h2>
        <label className="text-sm">Event code<input className={`${field} font-mono uppercase`} value={draft.code} onChange={set('code')} required /></label>
        <label className="text-sm lg:col-span-2">Name<input className={field} value={draft.name} onChange={set('name')} required /></label>
        <label className="text-sm">Category
          <select className={field} value={draft.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="text-sm lg:col-span-2">Venue<input className={field} value={draft.venue} onChange={set('venue')} required /></label>
        <label className="text-sm">Date and time<input className={field} type="datetime-local" value={draft.startsAt} onChange={set('startsAt')} required /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">Price (₹)<input className={field} type="number" min={0} value={draft.price} onChange={set('price')} required /></label>
          <label className="text-sm">Seats<input className={field} type="number" min={0} value={draft.seatsAvailable} onChange={set('seatsAvailable')} required /></label>
        </div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <button className="rounded-lg bg-ink px-5 py-2 text-sm font-semibold text-paper hover:bg-stamp">{editingId ? 'Save changes' : 'Add event'}</button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setDraft(blank); }} className="rounded-lg border border-line px-5 py-2 text-sm">Cancel edit</button>
          )}
        </div>
      </form>

      <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper/60 text-xs uppercase text-muted">
            <tr><th className="p-3">Code</th><th className="p-3">Event</th><th className="p-3">When</th><th className="p-3">Price</th><th className="p-3">Seats</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr key={ev.id} className="border-b border-line/60 last:border-0">
                <td className="p-3 font-mono text-xs">{ev.code}</td>
                <td className="p-3"><p className="font-medium">{ev.name}</p><p className="text-xs text-muted">{ev.venue}</p></td>
                <td className="p-3 whitespace-nowrap">{when(ev.startsAt)}</td>
                <td className="p-3">{rupees(ev.price)}</td>
                <td className="p-3">{ev.seatsAvailable}</td>
                <td className="p-3 whitespace-nowrap text-right">
                  <button onClick={() => addSeats(ev)} className="px-2 text-xs font-semibold hover:text-stamp">+ Seats</button>
                  <button onClick={() => edit(ev)} className="px-2 text-xs font-semibold hover:text-stamp">Edit</button>
                  <button onClick={() => remove(ev)} className="px-2 text-xs font-semibold text-stamp hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Toast notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
