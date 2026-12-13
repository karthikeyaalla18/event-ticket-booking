import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BookingItem } from './BookingItem';
import type { Booking } from '../types';

const inDays = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();
const booking = (o: Partial<Booking> = {}, eventStartsAt = inDays(5)): Booking => ({
  id: 7, eventId: 1, tickets: 2, totalPrice: 1000, bookedAt: inDays(-1), status: 'confirmed',
  event: { id: 1, code: 'ROCK-01', name: 'Rock Night', venue: 'Hitex', category: 'concert', startsAt: eventStartsAt, price: 500, seatsAvailable: 8 },
  ...o,
});

describe('BookingItem', () => {
  it('shows tickets and total price', () => {
    render(<BookingItem booking={booking()} onCancel={vi.fn()} />);
    expect(screen.getByText('Rock Night')).toBeInTheDocument();
    expect(screen.getByText(/2 tickets/i)).toBeInTheDocument();
    expect(screen.getByText(/1,000/)).toBeInTheDocument();
  });

  it('lets the user cancel an upcoming confirmed booking', async () => {
    const onCancel = vi.fn();
    render(<BookingItem booking={booking()} onCancel={onCancel} />);
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledWith(7);
  });

  it('hides Cancel for a cancelled booking', () => {
    render(<BookingItem booking={booking({ status: 'cancelled' })} onCancel={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
    expect(screen.getByText(/cancelled/i)).toBeInTheDocument();
  });

  it('hides Cancel once the event has started', () => {
    render(<BookingItem booking={booking({}, inDays(-1))} onCancel={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
  });
});
