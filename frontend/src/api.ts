import type { Booking, EventItem, User } from './types';

const TOKEN_KEY = 'stubs.token';
const USER_KEY = 'stubs.user';

export const session = {
  get token() { return localStorage.getItem(TOKEN_KEY); },
  get user(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  },
  save(token: string, user: User) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

// Small fetch wrapper: adds the token, parses JSON and throws the server's error message.
async function call<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(session.token ? { Authorization: `Bearer ${session.token}` } : {}),
      ...options.headers,
    },
  });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body as T;
}

const post = <T>(path: string, data?: unknown) => call<T>(path, { method: 'POST', body: JSON.stringify(data ?? {}) });

type AuthResult = { token: string; user: User };

export const api = {
  register: (name: string, email: string, password: string) => post<AuthResult>('/auth/register', { name, email, password }),
  login: (email: string, password: string) => post<AuthResult>('/auth/login', { email, password }),

  listEvents: () => call<EventItem[]>('/events'),
  searchEvents: (params: Record<string, string>) => {
    const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '')).toString();
    return call<EventItem[]>(`/events/search?${query}`);
  },
  createEvent: (e: Omit<EventItem, 'id'>) => post<EventItem>('/events', e),
  updateEvent: (id: number, e: Partial<EventItem>) => call<EventItem>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(e) }),
  deleteEvent: (id: number) => call<void>(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: number, seats: number) => post<EventItem>(`/events/${id}/add-seats`, { seats }),

  book: (eventId: number, tickets: number) => post<Booking>(`/events/${eventId}/book`, { tickets }),
  myBookings: () => call<Booking[]>('/bookings/me'),
  cancelBooking: (id: number) => post<Booking>(`/bookings/${id}/cancel`),
};
