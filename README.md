# NEXUS

A dark, cinematic entertainment hub with separate Home, Games, Movies, Shows, and Downloads page views. Movies and shows use Internet Archive embedded playback.

## Current features

- Responsive Netflix-inspired interface with distinct Home, Games, Movies, Shows, and Downloads pages
- Games catalog with browser-game and Windows-game entries
- Download vault for authorized game installers and archives
- Movies and Shows catalogs using the official Internet Archive embedded player
- Archive playback inside NEXUS, including the Archive player's own playlist and previous/next controls when available
- Add movie and show forms that accept an Internet Archive item URL, embed URL, iframe code, or item identifier
- Search across games, movies, shows, and downloads

## Publish with GitHub Pages

1. Open repository Settings → Pages.
2. Under Build and deployment, choose Deploy from a branch.
3. Select branch main and folder / (root), then Save.
4. Wait for GitHub Pages to publish the site.

## Add an Internet Archive movie or show

1. Open the Movies or Shows section.
2. Click Add movie or Add show.
3. Enter a title.
4. Paste the Internet Archive item link (for example, https://archive.org/details/ITEM_ID), embed link (https://archive.org/embed/ITEM_ID), the iframe code from Archive's Share → Embed option, or just the item identifier.
5. Optionally add a description and poster image URL, then save.
6. Select Watch now to load the Archive player inside NEXUS. The Internet Archive player handles its own playback and episode navigation.

The starter Shows collection includes The Office (item identifier `the-office-us_202611`) and Lanterns (item identifier `lanterns_202612`). Their embed URLs are `https://archive.org/embed/the-office-us_202611` and `https://archive.org/embed/lanterns_202612`.

**Copyright and permissions:** Only add items you own or are authorized to make publicly available. The fact that an Internet Archive item page is visible or playable does not automatically establish permission to redistribute or publicly stream its contents. NEXUS embeds the Archive player; it does not copy or host the video files.

## Important GitHub Pages limitation

GitHub Pages serves static files and does not provide a shared database or backend. Movies and shows added through the on-page forms are saved in the current visitor's browser only. To make a new title appear for every visitor, its entry must be added to the shared catalog in the repository (or NEXUS must be connected to a backend-backed catalog).

## Games and downloads

- Add only game download links for files you own or are authorized to distribute.
- A Windows .exe, .rar, .7z, or .zip archive is not a browser game. Download and extract Windows games locally; browser play requires HTML5/WebAssembly or a separate authorized streaming service.

## Project files

- index.html — page structure, sections, and add-item forms
- styles.css — responsive visual design
- app.js — navigation, games, downloads, and search
- archive-catalog.js — Internet Archive movie/show catalog and embedded playback

## Embedded Lovable player

- The **Player** page embeds the supplied Lovable-hosted player at `https://archive-playback-parlor.lovable.app/` inside NEXUS.
- Each movie/show card has **Copy to Player**. It copies that item's official Internet Archive embed URL, opens the Player page, and asks the visitor to paste the URL into the embedded app. The app is cross-origin, so NEXUS cannot safely type into its input automatically without a documented integration API from that app.
- The **Archive player** action remains available as a direct fallback.
- The Lovable app must permit being displayed in an iframe. If it sends an anti-embedding policy, use the Open player in a new tab fallback.
- This integration does not bypass school or network filtering. If a network blocks Internet Archive or the upstream video host, a separate embedded UI cannot remove that block.
