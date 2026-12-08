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
- archive-catalog.js — Internet Archive movie/show catalog and card actions
- nexus-player.js — native NEXUS Archive Deck player, metadata, settings, and embed code

## Integrated NEXUS Archive Deck player

- The **Player** page includes the Archive Deck controls directly in NEXUS; it is not a link or an iframe to the separate Lovable website.
- Load an Internet Archive item by pasting an `archive.org/details`, `archive.org/embed`, or `archive.org/download` URL, or by entering an item identifier.
- The player displays available item metadata, embeds the official Internet Archive player, and offers playlist and autoplay settings.
- Movie and show cards use **Play in NEXUS** to load the selected item directly into the NEXUS Player page without copy/paste.
- The embed-code panel generates and copies an iframe snippet for the selected Archive item.
- Internet Archive controls and availability still depend on the source item and network. NEXUS does not bypass school or network filtering.
