# Production booking setup

The website is usable as a local demonstration. Cross-device bookings, authentication, live payments, reminders, and third-party review feeds require private service credentials and server-side code.

## Environment variables

Create a local `.env` file (never commit it):

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_RAZORPAY_KEY_ID=
```

Keep `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, email-provider secrets, and WhatsApp access tokens only in server functions.

## Suggested Supabase tables

- `bookings`: reference, client details, service, event date/time, location, estimate, deposit, status and timestamps.
- `booking_extras`: booking id, extra name and price.
- `blackout_dates`: date, note and created timestamp.
- `inspiration`: booking id and approved image URL.
- `payment_events`: booking id, provider order/payment ids, amount and verified status.

Enable row-level security. Clients should read only a booking associated with a short-lived authenticated link; admin operations should require a Supabase-authenticated owner account.

## Razorpay flow

1. Admin confirms availability.
2. A server function creates the Razorpay order for the agreed deposit.
3. The browser opens Razorpay Checkout using the public key and returned order id.
4. A server function verifies the payment signature using the secret.
5. Only the server marks the deposit paid and triggers confirmation/reminders.

Never trust an amount or `paid` status sent directly by the browser.

## Communication flow

Trigger confirmation, preparation reminder, appointment reminder and review request from a server function or scheduled job. Use an approved WhatsApp Business provider or transactional email provider, and store delivery status against the booking.
