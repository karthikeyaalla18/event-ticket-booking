export type Category = 'concert' | 'conference' | 'sports' | 'theatre';

export interface EventItem {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export interface Booking {
  id: number;
  eventId: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
  event?: EventItem;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export const CATEGORIES: Category[] = ['concert', 'conference', 'sports', 'theatre'];
