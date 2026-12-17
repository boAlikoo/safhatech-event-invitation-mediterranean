# Customize an invitation

1. Copy `Source-Code` for the new customer. Keep configuration in `src/data/` and approved public images under `public/images/`. An image at `public/images/venue.webp` uses `/images/venue.webp` in JSON.
2. Update `event.json` with the event identity, initials, both languages, and its local start time. For example, `"localDateTime": "2027-06-12T17:00"` with `"timezone": "Asia/Beirut"` means 5 PM in Beirut. Enter local wall time without an offset. Invalid or skipped DST times fail validation. A repeated local time uses the earlier occurrence.
3. Set `personalPhoto` to an image object or `null` to use `heroFallback`. For example, `"heroFallback": {"src": "/images/venue.webp", "alt": {"en": "Garden courtyard", "ar": "ساحة الحديقة"}}`. Use permission-cleared photos and remove personal assets the site no longer needs from `public/`.
4. Edit `schedule.json` for the timeline, `venue.json` for place and directions, `guestInfo.json` for guest guidance, and `gallery.json` for gallery images. Leave `mapsUrl` blank when there is no approved public map destination.
5. Use `settings.json` to turn sections on or off. Set `maxGuests` to the total party size including the guest completing the form. An empty `rsvpDeadline` leaves the RSVP cutoff disabled. For an earlier cutoff use a value such as `"2027-06-05T20:00"` in the event timezone.
6. Keep `demo` set to `true` and `whatsapp` empty for public portfolio demos. For a live event, set `demo` to `false` and enter the host’s approved WhatsApp number with country code and digits only. Verify the recipient yourself before sharing the invitation. Guest details remain in the browser until the guest copies them or explicitly continues to WhatsApp. The site has no RSVP inbox or database.
7. Edit `theme.json` for colors, typography, and decoration. Use the locale files in `src/locales/` for interface copy and each data record’s `en` and `ar` fields for event content. Update `index.html` for the default browser and social metadata and `public/images/event-favicon.svg` for the browser icon. Replace that asset or change the icon link in `index.html`.
8. Run `npm run validate`, `npm test`, `npm run lint`, and `npm run build`. Preview both languages and complete an RSVP at desktop and phone sizes. Day-to-day changes belong in JSON and public assets. `src/components/`, `src/utils/`, and `src/App.jsx` handle the shared behavior.



## Theme examples

Edit these properties in `src/data/theme.json` to set a new palette and typography. Keep the other theme properties in the file.

```json
{
  "primary": "#0942aa",
  "background": "#faf5e9",
  "headingFont": "Georgia, serif",
  "bodyFont": "\"Commissioner\", system-ui, sans-serif",
  "arabicFont": "Readex Pro, sans-serif",
  "botanical": "/images/botanical.webp"
}
```

Set `botanical` to `null` for a simpler look. In `settings.json`, change `sections.gallery` to `true` after adding your images to `gallery.json`. Each image needs a unique `id`, its `src`, and bilingual `alt` text. For a formal occasion, update the event type and copy, swap the imagery, and review the spacing with the new text in both languages.
