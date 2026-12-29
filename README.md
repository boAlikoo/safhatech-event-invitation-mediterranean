# Lea & Elias | Safhatech Event Invitation

A bilingual, responsive event invitation with a local-time countdown, venue and schedule, and a reviewable WhatsApp RSVP. React, Vite, Tailwind CSS and Lucide run entirely in the browser.

```sh
npm ci
npm run dev
npm test
npm run validate
npm run lint
npm run build
npm run preview
```

See [Customization Guide](CUSTOMIZATION_GUIDE.md) and [Data Structure](DATA_STRUCTURE.md). Build from this folder with `npm run build` and publish `dist` on a static host. The site uses section anchors and needs no route rewrites. The supplied demo uses fictional details and generated photographs. It previews and copies an RSVP locally. A configured live invitation hands the reviewed message to WhatsApp, where the guest chooses whether to send it.

## Design and motion

The Mediterranean design keeps the cream, cobalt, lemon and coral palette from `src/data/theme.json`. Arched photo frames echo the garden archways, a CSS majolica tile ribbon frames the event facts, the schedule is a dashed timeline with icon stops, the venue sits on an overlapping card, and the RSVP form is a cream card on a tiled cobalt band. The hero names rise in on load, photos open from their arch, and sections reveal as they scroll into view. Only `src/App.jsx` and `src/index.css` differ from the master; the RSVP, dialog and utility code is unchanged. All motion is switched off for visitors who ask for reduced motion.
