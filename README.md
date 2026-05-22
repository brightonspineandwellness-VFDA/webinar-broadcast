# VFDA Webinar Broadcast Page

A self-contained broadcast/waiting room page for Virtual Front Desk Academy webinars.
Works for unlimited future webinars — no code changes needed after setup.

---

## How It Works

The page reads a Unix timestamp from the URL (`?t=`), counts down to that time,
then automatically flips to the "We're live — Join Now" state when the countdown hits zero.

**You never touch the code again.** For each new webinar, you run one script
to generate the URL, then paste it into GHL.

---

## Files

```
app/
  webinar-broadcast/
    page.tsx       ← Main broadcast page (client component)
    layout.tsx     ← Fonts + metadata

generate-webinar-url.js  ← Run this for each new webinar
```

---

## Setup (One Time)

1. Drop these files into your existing Next.js project at `virtualfrontdeskacademy.com`
2. Deploy to Vercel — the route `/webinar-broadcast` will be live automatically
3. Done. The page is ready for any webinar.

---

## For Each New Webinar

### Step 1 — Generate the URL

Open `generate-webinar-url.js` and update the three values at the top:

```js
const WEBINAR_DATETIME = '2025-08-15T19:00:00-04:00'  // date + time + timezone
const ZOOM_JOIN_URL    = 'https://zoom.us/j/123456789' // your actual Zoom link
const WEBINAR_TITLE    = 'The Virtual Front Desk Fix'  // shows on the page
```

Then run:

```bash
node generate-webinar-url.js
```

It outputs something like:

```
🔗 BROADCAST URL:
https://virtualfrontdeskacademy.com/webinar-broadcast?t=1755385200&zoom=https%3A%2F%2Fzoom.us%2Fj%2F123&title=The+Virtual+Front+Desk+Fix
```

Or pass arguments directly:

```bash
node generate-webinar-url.js "2025-08-15T19:00:00-04:00" "https://zoom.us/j/123" "My Webinar"
```

### Step 2 — Paste the URL into GHL

In your webinar reminder workflow, set the button/link in your email to the URL above.
Use the **same URL** for all three reminders (24hr, 1hr, 15min) — they all point to
the same page and the countdown is always accurate.

---

## URL Parameters

| Param   | Required | Description                            | Example                     |
|---------|----------|----------------------------------------|-----------------------------|
| `t`     | Yes      | Unix timestamp of webinar start        | `?t=1755385200`             |
| `zoom`  | Optional | Encoded Zoom join URL                  | `&zoom=https%3A%2F%2F...`   |
| `title` | Optional | Webinar title shown on page            | `&title=My+Webinar`         |

If `zoom` is omitted, the page uses the `DEFAULT_ZOOM_URL` constant in `page.tsx`.
If `title` is omitted, it uses `DEFAULT_WEBINAR_TITLE`.

---

## Page Behavior

| State              | Trigger                              | What the page shows                        |
|--------------------|--------------------------------------|--------------------------------------------|
| Pre-live           | More than 15 min before start        | Countdown timer, tips, no join button      |
| Early access       | Within 15 min of start               | Countdown + "Join Early" button appears    |
| Live               | Countdown hits zero                  | "We're live" message + Join button         |

The 15-minute early access window is controlled by `EARLY_ACCESS_MINUTES` in `page.tsx`.

---

## Timezone Tips

Always include the UTC offset in your datetime string to avoid timezone bugs:

```
Eastern (EDT, Apr–Nov):   2025-08-15T19:00:00-04:00
Eastern (EST, Nov–Mar):   2025-01-15T19:00:00-05:00
Central (CDT):            2025-08-15T19:00:00-05:00
Pacific (PDT):            2025-08-15T19:00:00-07:00
```

The page displays the time to visitors in their local timezone automatically
(JavaScript `Date` handles this).

---

## Dev Mode

In development (`NODE_ENV=development`), a toggle button appears in the top-right corner
so you can preview the live state without waiting for the countdown. It's hidden in production.
