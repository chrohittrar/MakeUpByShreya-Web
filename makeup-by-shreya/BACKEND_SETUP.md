# Production booking setup

The website is usable as a local demonstration. Cross-device bookings, authentication, live payments, reminders, and third-party review feeds require private service credentials and server-side code.

## Environment variables

Create a local `.env` file (never commit it):

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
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

## Private appointment diary setup

The appointment diary uses Supabase Auth and a database with row-level security. The website and its sign-in screen are public, but appointment records are accessible only to explicitly authorized accounts. Calendar events created by the iPhone Shortcut are separate and are not synchronized back to the diary.

1. Create a Supabase project. In Authentication settings, enable email/password sign-in and disable public sign-ups. Create the owner's email/password account in Authentication → Users, and copy its user ID. Use a strong password; do not put it in the website or repository.
2. In the Supabase SQL Editor, run the complete contents of `supabase/appointments.sql`. This transaction creates the tables, owner allowlist, and access policies. It intentionally fails if an object with one of these names already exists; inspect and migrate any existing tables, functions, and policies before adapting the script rather than applying it blindly.
3. Still in the SQL Editor, authorize the account by running the following with the copied Auth user ID substituted for the example UUID:

   ```sql
   insert into public.appointment_owners (user_id)
   values ('00000000-0000-0000-0000-000000000000')
   on conflict do nothing;
   ```

   Only add accounts that should access the diary. Each authorized account sees its own appointments. Removing its row revokes access without deleting its data.
4. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` using the project's API URL and **publishable** key (the legacy **anon** key also works). These values are visible to browsers. **Never use a secret or service-role key** in the website or any `VITE_` variable.
5. Add the same two public environment variables to the deployment provider and redeploy. Restart the local Vite server after changing `.env.local`.
6. Sign in on the appointment page. If you have appointments previously saved on this browser, use the optional import offered there. Import only adds missing records, is safe to retry, and leaves the browser copy untouched. If an imported appointment is later deleted from Supabase, importing again will restore it from the retained browser copy. Repeat on each device with local records. Check the imported appointments before clearing any browser data.
7. Verify with a test appointment and a second, unauthorized account: the owner should be able to create, read, update, and delete their own entries, while the unauthorized account must not be able to access or create any. On the iPhone, confirm the existing Shortcut still creates an event at the correct time with a one-day alert.

The app requires the SQL policies and owner allowlist; hiding the page or disabling signup alone does not protect data. Keep project credentials private, enable backups as appropriate, and review Supabase Auth and database settings before production use.

## Public portfolio photo uploads

After completing the private appointment setup above, run `supabase/portfolio-photos.sql` in the Supabase SQL Editor. It creates a **public** `portfolio-photos` Storage bucket and permits public image listing, so do not upload private photos. The gallery shows uploaded portfolio photos. Use the photo manager to add the home hero, four home showcase looks, About portrait, Classes image, and the bridal, engagement and party/occasion service images. Empty website sections show placeholders until a photo is uploaded. Only accounts on the existing appointment-owner allowlist can upload or delete images. Images are limited to JPEG, PNG or WebP and 10 MB each. Photos may remain in browser or CDN caches for a while after deletion.

The storage setup intentionally fails if the bucket or its named policies already exist. Review existing policies before adapting it; do not delete unrelated policies. The additional restrictive policies protect this bucket against broad existing policies for browser roles while leaving other buckets unchanged. Verify anonymously that listing and image display work but uploads, overwrites and deletion are denied, then verify that an approved owner can upload and delete and an unapproved signed-in user cannot. Also test after removing an owner from the allowlist.

If an upload reports a network error, refresh the photo manager before retrying: the server may have completed the upload before the connection failed. The portfolio starts empty until photos are uploaded.

For a site image replacement, the new file is uploaded before old versions are removed. If cleanup fails, the manager reports it; the newest file is used. Deleting a site image attempts to remove all its saved versions so the section shows a placeholder until another photo is uploaded. Avoid simultaneous edits to the same site image from multiple devices, and refresh the manager after any network error before retrying.
