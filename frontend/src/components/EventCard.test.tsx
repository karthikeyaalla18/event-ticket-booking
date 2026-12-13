import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EventCard } from './EventCard';
import type { EventItem } from '../types';

const inDays = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();
const event = (o: Partial<EventItem> = {}): EventItem => ({
  id: 1, code: 'ROCK-01', name: 'Rock Night', venue: 'Hitex', category: 'concert',
  startsAt: inDays(5), price: 500, seatsAvailable: 10, ...o,
});

describe('EventCard', () => {
  it('shows the event details', () => {
    render(<EventCard event={event()} onBook={vi.fn()} />);
    expect(screen.getByText('Rock Night')).toBeInTheDocument();
    expect(screen.getByText(/Hitex/)).toBeInTheDocument();
    expect(screen.getByText(/10 seats left/i)).toBeInTheDocument();
  });

  it('books the chosen number of tickets', async () => {
    const onBook = vi.fn();
    render(<EventCard event={event()} onBook={onBook} />);
    const qty = screen.getByLabelText(/tickets/i);
    await userEvent.clear(qty);
    await userEvent.type(qty, '3');
    await userEvent.click(screen.getByRole('button', { name: /book/i }));
    expect(onBook).toHaveBeenCalledWith(1, 3);
  });

  it('disables the Book button when sold out', () => {
    render(<EventCard event={event({ seatsAvailable: 0 })} onBook={vi.fn()} />);
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables the Book button when the event has started', () => {
    render(<EventCard event={event({ startsAt: inDays(-1) })} onBook={vi.fn()} />);
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled();
  });
});
