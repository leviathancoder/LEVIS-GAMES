# LEVIS GAMES implementation plan

## Product shape

LEVIS GAMES is a static, no-build browser arcade hosted from the repository root. The home page presents four original mini-games in a branded card system and launches each game in an accessible modal canvas. The implementation uses plain HTML, CSS, and JavaScript so the repo can run with `python3 -m http.server` or deploy directly to a static host.

## Project structure

- `index.html` — LEVIS GAMES landing page, arcade cards, official-source links, and game modal shell.
- `styles.css` — red/white/ink visual system, responsive layout, cards, modal, and controls.
- `app.js` — four self-contained canvas game modes: TRACK//SHIFT, STILLFRAME, REDLINE RALLY, and BLOCK//BUILD.
- `assets/levis-games-mark.svg` — original favicon and brand mark.
- `public/manus-routes.json` — declared page route for the static app.
- `SOURCES.md` — source and attribution notes that distinguish genre inspiration from copied proprietary work.
- `README.md` — run instructions and feature overview.

## Design direction

### Candidate styles

- **Redline editorial arcade** — 0.06 probability.
- **Soft pastel toybox** — 0.08 probability.
- **Dark cyber terminal** — 0.07 probability.

**Chosen style: Redline editorial arcade.** It combines Swiss poster structure with a compact analog arcade board: oversized type, asymmetric composition, registration-like labels, hard shadows, and a single ownable red.

### Core principles

1. **Sharp entry points:** each game card states its genre, rule, and control in one glance.
2. **High contrast:** LEVIS red, paper white, and ink black create a clear hierarchy and keep canvas games legible.
3. **Originality over imitation:** mechanics can feel familiar, but names, visuals, and code are authored for this repo.
4. **Lightweight by default:** no external runtime dependencies, network calls, trackers, or downloaded game assets.

### Color philosophy

`#e21d38` is the signature LEVIS red: energetic, competitive, and visible against the paper background. `#f6f4f0` keeps the page warmer than pure white, while `#171719` gives the games and type an inked editorial anchor.

### Layout paradigm

The page uses a left-rail editorial layout with asymmetrical hero columns, split game cards, and a diagonal / rotated arcade board. Content is not centered into a generic dashboard; it reads like a compact printed game guide that opens into an interactive cabinet.

### Signature elements

- The red vertical rail and LG mark.
- Hard black offset shadows and small uppercase cartridge labels.
- Red canvas game worlds rendered from procedural shapes rather than third-party art.

### Interaction philosophy

Every card leads to an immediate playable surface. The modal preserves the page underneath, clearly states controls before input, and supports reset/close without leaving the arcade.

### Animation

Keep motion purposeful and short: card lift on hover, a slow hero-board tilt, canvas motion driven only by gameplay, and no decorative loops that compete with the game surface.

### Typography system

Use system sans-serif for portability. Heavy display weight and tight tracking identify the LEVIS wordmark and game titles; small uppercase labels carry metadata; body copy uses a calm readable size with softer ink contrast.

### Brand essence

**Positioning:** a small, fast browser arcade for people who want a sharp game before the next tab. **Personality:** direct, energetic, handmade.

**Brand voice:** short, confident, a little competitive. Example lines: “PLAY SHARP.” and “Same adrenaline, new names, new rules.”

### Wordmark and logo

The mark is a block LG monogram inside a red square. It is intentionally simple enough to remain crisp as a favicon, badge, and canvas stamp.

## Source boundary

The requested examples are referenced only as genre touchstones and as official outbound links. The implementation does not copy their code, character names, logos, or art. The four local games are newly named and use procedural canvas primitives.
