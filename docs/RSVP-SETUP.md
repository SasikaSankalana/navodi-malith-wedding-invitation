# RSVP → Google Sheet setup

1. Create a new Google Sheet (e.g. "Wedding RSVPs").
2. **Extensions → Apps Script**. Replace the contents with `docs/rsvp-apps-script.gs`. Save.
3. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Authorize when prompted, then copy the **Web app URL** (ends in `/exec`).
4. Create `.env.local` in the project root (see `.env.example`):
   `NEXT_PUBLIC_RSVP_URL=<the /exec URL>`
5. Restart `npm run dev`. On Vercel/Netlify, add the same variable in project settings and redeploy.

If you edit the script later, use **Deploy → Manage deployments → Edit → New version**; the URL stays the same.
The first row of the sheet is filled with headers automatically on the first RSVP.
