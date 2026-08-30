# QuickServe

A service-booking MVP for the Modern Web & App Development Hackathon. Customers browse local
service providers, submit bookings, and track status through to completion and review. Providers
manage incoming requests through accept → in-progress → completed.

Built as plain **HTML / CSS / JavaScript (ES modules)** with **Firebase (Auth + Firestore)** —
no build step, no bundler, so it runs by opening the files directly or through any static host.

## ✨ Two visual moods

A theme switcher in the navbar swaps the whole site between two palettes:
- **Dahlia** — soft cream, mauve and slate-blue, elegant/editorial (default)
- **Digital** — near-black, coral and blush pink, bold/tech

Both share the same signature element: a CSS 3D "cube field" in the hero and mouse-tracking
3D tilt on every provider card (`js/ui.js` → `attachTilt`).

## 🚀 Running it

**Fastest path — demo mode (no setup):** just open `index.html` in a browser (or serve the
folder with any static server, e.g. `npx serve .`). The app detects that no Firebase keys have
been added and automatically runs on `localStorage` instead — full workflow, data survives a
refresh, nothing to configure. A small banner at the top says "Demo mode" while this is active.

**Full setup — real Firebase (for grading "Authentication & role-based features" / "Database & persistence"):**
1. Create a project at https://console.firebase.google.com
2. **Build → Authentication → Sign-in method** → enable **Email/Password**
3. **Build → Firestore Database** → Create database (test mode is fine for a hackathon)
4. **Project settings → General → Your apps** → add a Web app → copy the config object
5. Paste it into `js/firebase-config.js` (replace the `YOUR_...` placeholders)
6. Reload the site — the demo banner disappears and everything now reads/writes Firestore

No other code changes are needed; `js/store.js` automatically switches from localStorage to
Firebase the moment real keys are present.

## 🗂 Structure

```
quickserve/
├── index.html                 Home / hero / featured providers
├── providers.html             Browse, search, filter, sort
├── provider-details.html      Provider profile + booking form + reviews
├── login.html / signup.html   Auth (role: customer or provider)
├── customer-dashboard.html    My bookings, status, leave a review
├── provider-dashboard.html    Incoming bookings, accept/reject, progress
├── css/style.css              Design tokens, both theme moods, 3D effects
└── js/
    ├── firebase-config.js     Your Firebase keys go here
    ├── store.js                Data layer (Firebase or localStorage, same API)
    ├── seed-data.js            8 demo providers across 8 categories
    ├── app.js                  Theme toggle, nav auth state, toasts, helpers
    └── ui.js                   Provider card markup, cube field, 3D tilt
```

## 👥 Demo credentials

Demo mode has no pre-seeded accounts — sign up fresh (takes 10 seconds):
- Sign up as **Customer** → browse providers → book one → track it on your dashboard
- Sign up as **Provider** and use the **exact name of a seed provider** (e.g. `Bilal Cleaning Co.`)
  so the dashboard matches you to that provider's sample bookings — or just book something as a
  customer first, then flip to a provider account to accept/complete it.

## ✅ Business rules implemented

- Every booking gets a unique ID (`BK-<timestamp>-<random>`)
- Required fields are validated client-side before a booking submits
- Status can only move forward along `pending → accepted → in_progress → completed`,
  or `pending → rejected` — enforced in `store.js` (`ALLOWED_TRANSITIONS`), not just hidden in the UI
- A rejected booking can never move to in-progress
- A completed booking has no edit action in either dashboard
- A review can only be left once a booking is `completed`, and only once per booking

## 🤖 AI tools used

Built with assistance from Claude (Anthropic) for code generation and UI design.
