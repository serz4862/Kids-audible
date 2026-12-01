# Bear Story Garden

Requires Node.js 20.9 or newer.

npm install
npm run dev

Open http://localhost:3000. On a phone on the same Wi-Fi, open http://YOUR-COMPUTER-IP:3000. The Story QR codes section is always visible below the library, with a link in the header. When opening on localhost, the server detects a private Wi-Fi address for the QR links; you can change it in the visible QR address field. Allow incoming connections if your computer asks.

Architecture: Next.js serves the library and static MP3s from public/audio. Each QR encodes /?story=STORY-ID, which opens the matching player. Search and filtering run in the browser. The scanner uses html5-qrcode and accepts only known story IDs, never arbitrary redirects. Mobile audio may require tapping Play.

QR links open a dedicated page containing only the matching story and its audio controls, with no library or other stories. Playback starts automatically when the browser allows it; otherwise tap Play. Invalid story links show “Story not found” without loading any audio. Existing printed QR links use this same behavior after restarting the server.

For permanent printed QR codes, publish the site with HTTPS and set Parent corner to that permanent domain before exporting. Deploy this folder as a standard Next.js project. No database or account required. In-app camera access requires HTTPS except on localhost. Phone Camera scanning also works for local network URLs.

Three completed original audio files are included. Construction and space were not generated because the narration provider allowance ran out; no placeholder audio is presented as complete. To add a story, place its MP3 in public/audio and add its metadata to the stories array in app/stories.mjs. QR codes and the displayed count follow this same catalog.

Artwork uses playful emoji illustrations and theme colours. QR downloads are SVG files suitable for printing. Do not change deployed story IDs or domain after printing.

Phone QR cards: open http://192.168.1.22:3000 on your phone while it is on the same Wi-Fi and the computer is running. On the computer, check the address in the Story QR codes section before downloading the story codes; the setting is saved in that browser. There is one QR code per audio story. Scan using your phone Camera app, open the link, and tap Play. The player displays playing, paused, finished, or load-error status.

A printable set for the current Wi-Fi address is in public/story-qrs/index.html (served at /story-qrs/index.html), with one SVG per story. Regenerate it after an IP change, a catalog change, or deployment:

```sh
node scripts/export-story-qrs.mjs http://YOUR-COMPUTER-IP:3000
```

Use your permanent HTTPS origin instead for cards that must work outside your Wi-Fi.

To restart the app without development file watchers, double-click `Run Bear Story Garden.command`. It builds the app, replaces an existing server only when it belongs to this project, and starts the production server on all network interfaces at port 3000. Keep the Terminal window open.
