# Test report

Generated on 13 Dec 2026, 12:19 IST with Vitest.

## Backend (API, 48 tests)

```
 RUN  v5.1.2 /Users/karthikeyaalla/Desktop/event-ticket-booking/backend
      Coverage enabled with v8
 ✓ tests/auth.test.ts > POST /api/auth/register > creates a new user and returns a token 88ms
 ✓ tests/auth.test.ts > auth validation and login > rejects registering the same email twice 66ms
 ✓ tests/auth.test.ts > auth validation and login > rejects registration with missing fields 1ms
 ✓ tests/auth.test.ts > auth validation and login > rejects a password shorter than 6 characters 1ms
 ✓ tests/events.test.ts > events API > authentication > rejects requests without a token 279ms
 ✓ tests/auth.test.ts > auth validation and login > logs in with the right password 125ms
 ✓ tests/auth.test.ts > auth validation and login > rejects a wrong password 126ms
 ✓ tests/auth.test.ts > auth validation and login > rejects an unknown email 1ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > books tickets, reduces seats and stores the total price 404ms
 ✓ tests/events.test.ts > events API > authentication > rejects an invalid token 250ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects an invalid ticket count (0) and keeps seats the same 372ms
 ✓ tests/events.test.ts > events API > POST /api/events > lets an admin add an event 247ms
 ✓ tests/events.test.ts > events API > POST /api/events > does not let a normal user add an event 246ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects an invalid ticket count (-2) and keeps seats the same 369ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects a duplicate event code 248ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects an invalid ticket count (1.5) and keeps seats the same 371ms
 ✓ tests/events.test.ts > events API > POST /api/events > rejects invalid fields 247ms
 ✓ tests/events.test.ts > events API > GET /api/events > lists only upcoming events, soonest first 247ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects an invalid ticket count (two) and keeps seats the same 368ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > searches by part of the name, ignoring case 247ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects an invalid ticket count (null) and keeps seats the same 368ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > searches by venue 247ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > searches by category 247ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects more tickets than seats available 368ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > searches by price range 249ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > allows booking exactly the remaining seats, then rejects more 370ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > searches by date range 248ms
 ✓ tests/events.test.ts > events API > GET /api/events/search > combines filters 247ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > rejects booking an event that has already started 370ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > lets an admin update an event 246ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > returns 404 for a missing event 369ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > rejects changing the code to one that already exists 246ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > returns 404 for a missing event 245ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > keeps the price paid even if the ticket price changes later 369ms
 ✓ tests/events.test.ts > events API > PUT /api/events/:id > does not let a normal user update 247ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/book > needs a token 369ms
 ✓ tests/events.test.ts > events API > DELETE /api/events/:id > lets an admin delete an event 247ms
 ✓ tests/events.test.ts > events API > DELETE /api/events/:id > does not let a normal user delete 246ms
 ✓ tests/events.test.ts > ids in the URL > returns 400 when the id is not a number 123ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > lets an admin add seats 367ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > rejects a seat count that is not a positive whole number 363ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/events/:id/add-seats > does not let a normal user add seats 363ms
 ✓ tests/bookings.test.ts > bookings API > GET /api/bookings/me > shows only the logged-in user's bookings with event details 363ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cancels the booking and gives the seats back 362ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > does not let another user cancel it 362ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cannot cancel the same booking twice 362ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > cannot cancel after the event has started 363ms
 ✓ tests/bookings.test.ts > bookings API > POST /api/bookings/:id/cancel > returns 404 for a missing booking 362ms
 Test Files  3 passed (3)
      Tests  48 passed (48)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   96.48 |    90.98 |     100 |   98.55 |                   
 src               |   86.66 |       25 |     100 |   86.95 |                   
  app.ts           |   77.77 |       25 |     100 |   81.25 | 31-33             
 src/routes        |     100 |       90 |     100 |     100 |                   
  authRoutes.ts    |     100 |       50 |     100 |     100 | 10-15             
 src/services      |   95.28 |     91.3 |     100 |     100 |                   
  authService.ts   |   95.65 |    95.23 |     100 |     100 | 41                
  eventService.ts  |   90.24 |    80.76 |     100 |     100 | 48-51,60-65       
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 96.48% ( 247/256 )
Branches     : 90.98% ( 111/122 )
Functions    : 100% ( 73/73 )
Lines        : 98.55% ( 204/207 )
================================================================================
```

## Frontend (components, 8 tests)

```
 RUN  v5.1.2 /Users/karthikeyaalla/Desktop/event-ticket-booking/frontend
 ✓ src/components/BookingItem.test.tsx > BookingItem > shows tickets and total price 22ms
 ✓ src/components/BookingItem.test.tsx > BookingItem > lets the user cancel an upcoming confirmed booking 32ms
 ✓ src/components/BookingItem.test.tsx > BookingItem > hides Cancel for a cancelled booking 2ms
 ✓ src/components/BookingItem.test.tsx > BookingItem > hides Cancel once the event has started 1ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 24ms
 ✓ src/components/EventCard.test.tsx > EventCard > books the chosen number of tickets 49ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables the Book button when sold out 2ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables the Book button when the event has started 2ms
 Test Files  2 passed (2)
      Tests  8 passed (8)
```
