# Quilt

Community support and help exchange for students living away from family.

**Authors:** Trupal Patel and Heta Patel

**Class:** [CS 5610 Web Development, Northeastern University](https://johnguerra.co/classes/webDevelopment_online_fall_2026/)

**Live app:** https://quiltapp.onrender.com

**Demo video:** https://youtu.be/PMfS5-C8Qus

**Presentation video:** https://youtu.be/B0uSDcJKuvI

**Slides:** https://docs.google.com/presentation/d/13tQG-h5nn3-b5C339QzsjwyMYvQN2s5Z/edit?usp=sharing

**Design document:** [design-document.pdf](design-document.pdf) (Markdown version: [docs/design-document.md](docs/design-document.md))

## Project objective

Students living away from family often need small favors but don't know whom
to ask: groceries, a package pickup, a borrowed essential item. Quilt is a
campus and neighborhood board where people post **requests** when they need
help, or **offers** when they have time to give. Like a quilt, many small
pieces of help make a supportive community.

Quilt is for everyday favors, not emergencies. In an emergency, call 911.

![Quilt home page](docs/images/home.png)

## Screenshots

| Home                               | Offers: quilt board                                 |
| ---------------------------------- | --------------------------------------------------- |
| ![Home page](docs/images/home.png) | ![Offers quilt board](docs/images/offers-board.png) |

| Open requests                              | My claimed spots                                   |
| ------------------------------------------ | -------------------------------------------------- |
| ![Open requests](docs/images/requests.png) | ![My claimed spots](docs/images/claimed-spots.png) |

| Log in                           | Join Quilt                              |
| -------------------------------- | --------------------------------------- |
| ![Log in](docs/images/login.png) | ![Join Quilt](docs/images/register.png) |

## Features

**Help requests** (Heta, `helpRequests` collection)

- Post a request with a category, urgency, area, needed-by date, and a private
  contact note; edit or delete it.
- Browse open requests: search, filter by category and area, sort by urgency,
  and tap "I can help."
- Move a request between open, in progress, and completed; view completed
  requests; leave a star rating and thank-you note for the helper.

**Help offers** (Trupal, `helpOffers` collection)

- Post an offer with a date, availability, area, and number of spots; edit or
  delete it.
- Browse active offers: search, filter by category and area, claim a spot, and
  leave feedback afterward.
- See who claimed your offer, mark it full or completed, view past offers, and
  read the feedback you received.

**Shared**

- Accounts with Passport (local strategy) and sessions stored in MongoDB.
- Contact notes are visible only to the people involved; posts show a general
  area, never an address.

## How to use Quilt

1. Create an account, or log in with a demo account (see below).
2. **Need help?** Choose _Post a request_. When someone taps "I can help," you
   see their name under _My requests_. Mark the request completed and thank
   them with a rating.
3. **Have time?** Browse _Requests_ and tap "I can help." The requester's
   contact note appears under _My requests_ in the _Helping_ tab.
4. **Making a trip anyway?** Choose _Post an offer_. Track claims and feedback
   under _My offers_.
5. **Want to join a trip?** Browse _Offers_ and claim a spot. Find the contact
   note and leave feedback under _My claimed spots_.

Demo accounts created by the seed script (password `password123`):
`mansi`, `janvi`, `shivani`.

## Tech stack

- Node.js + Express (backend, `server.js`)
- MongoDB with the official Node driver (no Mongoose)
- React 18 with hooks, client-side rendered, built with Vite
- Passport (local strategy), express-session, connect-mongo
- react-router-dom, prop-types, Bootstrap
- ESLint and Prettier

The frontend calls the API with `fetch`. In development, Vite proxies `/api`
to Express; in production, Express serves the built React app. The browser
always talks to one origin, so no CORS library is needed.

## Instructions to build and run

Requirements: Node.js 20 or later and a MongoDB database (local or Atlas).

```bash
# 1. Install backend dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# then edit .env with your MONGO_URI and a long random SESSION_SECRET

# 3. Seed the database (40 users, 1,200 requests, 1,200 offers)
npm run seed

# 4. Install and build the frontend
npm run build

# 5. Start the server
npm start
# open http://localhost:3000
```

For development with hot reload, run these in two terminals:

```bash
npm run dev                 # Express API on port 3000
npm run dev --prefix frontend   # React app on port 5173
```

Quality checks:

```bash
npm run lint      # ESLint for backend and frontend
npm run format    # Prettier for all files
```

## Deployment (Render)

1. Push the repository to GitHub (`.env` is git-ignored).
2. Create a Render **Web Service** from the repository.
3. Build command: `npm install && npm install --prefix frontend --include=dev && npm run build --prefix frontend`. Start command: `npm start`.
4. Add environment variables `MONGO_URI`, `DB_NAME`, `SESSION_SECRET`, `NODE_ENV=production`, and `NODE_VERSION=22`.
5. In MongoDB Atlas, allow connections from Render's IP addresses.

## Project structure

```
server.js              Express app, sessions, Passport, static frontend
auth/                  Password hashing and Passport strategy
db/                    MongoDB connection and one module per collection
routes/                auth, requests (Heta), offers (Trupal)
seed/                  Synthetic data generators
middleware/            requireAuth (protects logged-in routes)
utils/                 Shared constants and query helpers
design-document.pdf    Design document (PDF)
docs/                  Design document (Markdown), mockups, screenshots, thumbnail
frontend/src/
  components/layout    Layout (Trupal), NavBar (Heta), EmergencyNotice
  components/shared    PatchCard, Pagination, StarRating, ProtectedRoute
  components/requests  Request components (Heta)
  components/offers    Offer components (Trupal)
  pages/               Home, Login, Register (Trupal), NotFound
```

Each React component lives in its own file with a matching CSS file.

## Use of AI

We used Claude (Anthropic) to brainstorm and refine the project idea, to
generate a first version of the code, to draft the design document, and to
create the wireframe mockups and the thumbnail. We reviewed, ran, and tested
the app ourselves, fixed the bugs we found, merged our work through pull
requests, and each of us can explain our own part of the code.

---

# Final project update

The sections above describe Project 3, which is also saved under the Git tag `project3-final`. This section describes what changed for the final project.

**Final project video:** https://youtu.be/HT8O69RBoNI

## Changes from the usability studies

- **Contact details right away.** After "I can help" or "Claim a spot," a confirmation shows the other person's contact note, with a link to the right page.
- **Clearer requests vs. offers.** The buttons are now labeled "Ask for help" (formerly Post a request) and "Offer help" (formerly Post an offer), and each page explains what it is for.
- **Urgency explained.** The request form explains what Low, Medium and High urgency mean.
- **Spots and patches explained.** A legend shows taken and open spots, and each helper patch shows how it is earned.
- **Pages update on their own.** My requests, My offers and My claimed spots refresh automatically every 30 seconds.
- **Easier to find things.** After completing an item, a message shows where it moved, and My requests and My offers have a search box.
- **Remember me.** Users can choose to stay logged in for 30 days.

## New features

- **My Quilt dashboard.** After logging in, the home page shows what needs your attention, upcoming trips, and your activity.
- **Detail pages with shareable links.** Every request and offer has its own page with full details and a "Copy link" button.
- **Notification badges.** The navigation bar shows counts of new helpers, claims, feedback and completed trips.
- **Ratings next to names.** Each requester and offerer shows their average rating.
- **Profile page.** Users can see their stats and rating and change their display name.
- **Dark mode.** A toggle in the navigation bar that remembers the user's choice.

## Design and accessibility

- **Typography:** Bricolage Grotesque for headings and Atkinson Hyperlegible for body text.
- **Colors:** a "fabric patch" palette with one color per category, on a denim and linen base. Solid denim buttons confirm, grey outlined buttons cancel, and red buttons delete. Darker tones are used behind white text so all text meets WCAG AA contrast, in light and dark mode.
- **Accessibility:** every page scores 100 for accessibility in Lighthouse, and the whole app can be used with the keyboard alone. ESLint now includes Prettier integration.

## Screenshots of the final version

| Contact note right after "I can help"                                   | Dark mode                                     |
| ----------------------------------------------------------------------- | --------------------------------------------- |
| ![Contact note after offering help](docs/images/final-contact-note.png) | ![Dark mode](docs/images/final-dark-mode.png) |

| Profile page                                   | Offer detail page                                       |
| ---------------------------------------------- | ------------------------------------------------------- |
| ![Profile page](docs/images/final-profile.png) | ![Offer detail page](docs/images/final-detail-page.png) |

## New files in the project structure

```
db/                    reputationDB, profileDB, activityDB
routes/                profile, activity
frontend/src/
  components/layout    NavBadge, ThemeToggle
  components/shared    Reputation, ActionNotice, CopyLinkButton
  components/dashboard Dashboard
  components/requests  RequestDetailPage
  components/offers    OfferDetailPage, OfferWeekView, WeekOfferChip, HelperPatches
  pages/               ProfilePage
  hooks/, utils/       useAutoRefresh, lastSeen, theme
```

## Use of AI in the final project

We also used Claude to help implement the final-version changes. As before, we reviewed, ran and tested every change ourselves.

## License

[MIT](LICENSE)
