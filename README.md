# NEXUS

A dark, cinematic entertainment hub for organizing browser games, Windows game downloads, and a personal Jellyfin library.

## Current starter build

- Responsive Netflix-inspired homepage and navigation
- Personal game catalog with browser-game and Windows-game entries
- Download vault for authorized game installers and archives
- Jellyfin connection settings and media-library browsing
- Search across games and saved downloads
- Browser-local settings and catalog storage

## Publish with GitHub Pages

1. Open the repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/ (root)**, then Save.
4. Wait for GitHub Pages to publish the site. The public URL will appear in the Pages settings.

## Connect Jellyfin

1. Open NEXUS and select the gear icon.
2. Enter your Jellyfin server URL, such as `https://media.example.com` or `http://192.168.1.20:8096`.
3. Create an API key in Jellyfin Dashboard → Advanced → API Keys and paste it into NEXUS.
4. Save the connection.

The browser must be able to reach the Jellyfin server. If NEXUS and Jellyfin are on different origins, configure Jellyfin/reverse-proxy CORS to allow the NEXUS site origin. Use HTTPS for remote access.

**Security:** The API key is stored in the current browser's local storage. Do not enter a privileged administrator key on a shared or untrusted device. Each visitor configures their own connection; NEXUS does not publish your key in the repository.

## Important limitations

- GitHub Pages hosts static files only. It does not run a private backend, database, authentication service, or game server.
- The starter catalog is stored in the visitor's browser, not shared between visitors. A future shared catalog/admin system needs a backend and authentication.
- NEXUS does not host copyrighted game files. Add only download links for games and files you own or are authorized to distribute.
- A Windows `.exe`, `.rar`, `.7z`, or `.zip` archive is not a browser game. Download the archive, extract it on Windows, and run the game locally. Browser play requires a game built for HTML5/WebAssembly or a separate streaming solution.
- Jellyfin playback is opened in the Jellyfin web app; this starter does not proxy or re-host media.

## Project files

- `index.html` — page structure
- `styles.css` — responsive visual design
- `app.js` — catalog, browser storage, search, and Jellyfin integration

## Roadmap

- Shared catalog and admin accounts backed by a secure service
- Richer game detail pages and cover-art management
- Better Jellyfin playback handoff and collections
- Optional remote game streaming from a PC you control


## Internet Archive show catalog

- The **Shows** section is seeded with the item identifier `the-office-us_202611` and embeds `https://archive.org/embed/the-office-us_202611` in the NEXUS player.
- The Internet Archive player supplies its own playlist and previous/next controls when available; NEXUS displays that player rather than trying to control its episode navigation.
- Use **Add show** to enter a title and an Internet Archive `/details/` or `/embed/` URL, or a bare item identifier. The form accepts only archive.org item links.
- Only add items you own or are authorized to make publicly available. An accessible item page does not by itself establish permission to redistribute or publicly stream the material.
- GitHub Pages is static. The seeded show appears for every site visitor, but shows added through the on-page form are saved in that visitor's browser only. To publish another show for all visitors, add its entry to the site's shared catalog in the repository or connect a backend-backed catalog.
