# Project Plan: Spotify Embed Player

## Goal

Build a local-first, responsive Spotify embed website for one user without requiring Spotify developer app registration or API credentials.

## Stack and runtime

- TypeScript and React with Vite.
- Spotify's official embedded player for tracks, albums, playlists, artists, shows, and episodes.
- No application backend, Spotify Web API calls, or persistent user data.

## First-version functionality

- Open Spotify search for a text query.
- Accept a pasted Spotify share URL or URI.
- Validate the content type and ID before creating an official Spotify iframe embed.
- Let Spotify's player provide playback controls and content information.
- Handle invalid links with a clear UI error.
- Responsive, accessible dark interface around the embedded player.

## Constraints

- Use only official Spotify embed URLs; do not extract or redistribute audio.
- Full playback and availability are determined by Spotify account status, region, and Spotify policy.
- Without an API, Spotify search opens on Spotify's website; the user pastes the share link back into the app.

## Validation

- Run the production build and available type checks.
- Verify Spotify search-link generation, share-link validation, and embed URL generation without developer credentials.
