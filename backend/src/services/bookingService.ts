import { type Database, inTransaction } from '../db/database.js';
import { badRequest, forbidden, notFound } from '../errors.js';
import type { createBookingRepository } from '../repositories/bookingRepository.js';
import type { createEventRepository } from '../repositories/eventRepository.js';

type BookingRepo = ReturnType<typeof createBookingRepository>;
type EventRepo = ReturnType<typeof createEventRepository>;

const isPositiveWholeNumber = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1;

export function createBookingService(db: Database, bookings: BookingRepo, events: EventRepo, now: () => Date = () => new Date()) {
  const getEvent = (id: number) => {
    const event = events.findById(id);
    if (!event) throw notFound('Event not found');
    return event;
  };
  const hasStarted = (startsAt: string) => new Date(startsAt) <= now();

  return {
    book(userId: number, eventId: number, tickets: unknown) {
      if (!isPositiveWholeNumber(tickets)) throw badRequest('Number of tickets must be a whole number of at least 1');

      // Read, check and write in one transaction so two people can't take the same last seats.
      return inTransaction(db, () => {
        const event = getEvent(eventId);
        if (hasStarted(event.startsAt)) throw badRequest('This event has already started, so it cannot be booked');
        if (tickets > event.seatsAvailable) {
          throw badRequest(`Only ${event.seatsAvailable} seats are available`);
        }
        events.update({ ...event, seatsAvailable: event.seatsAvailable - tickets });
        return bookings.insert({
          userId,
          eventId,
          tickets,
          totalPrice: event.price * tickets,
          bookedAt: now().toISOString(),
          status: 'confirmed',
        });
      });
    },

    addSeats(eventId: number, seats: unknown) {
      if (!isPositiveWholeNumber(seats)) throw badRequest('Seats to add must be a whole number of at least 1');
      return inTransaction(db, () => {
        const event = getEvent(eventId);
        return events.update({ ...event, seatsAvailable: event.seatsAvailable + seats });
      });
    },

    listForUser(userId: number) {
      return bookings.findByUser(userId).map((b) => ({ ...b, event: events.findById(b.eventId) }));
    },

    cancel(userId: number, bookingId: number) {
      return inTransaction(db, () => {
        const booking = bookings.findById(bookingId);
        if (!booking) throw notFound('Booking not found');
        if (booking.userId !== userId) throw forbidden('You can only cancel your own bookings');
        if (booking.status === 'cancelled') throw badRequest('This booking is already cancelled');
        const event = getEvent(booking.eventId);
        if (hasStarted(event.startsAt)) throw badRequest('The event has already started, so it cannot be cancelled');

        bookings.setStatus(booking.id, 'cancelled');
        events.update({ ...event, seatsAvailable: event.seatsAvailable + booking.tickets });
        return { ...booking, status: 'cancelled' as const };
      });
    },
  };
}
