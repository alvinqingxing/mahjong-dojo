# Mahjong Dojo — Beginner Mahjong Tutorial & PWA

**Play live:** https://mahjong-dojo.org/

A mobile-first, offline-capable Progressive Web App built with **vanilla JavaScript (ES Modules), HTML5, and CSS** — zero build step and zero external runtime dependencies — designed to help complete beginners learn Mahjong step-by-step.

Defaults to **Classic / Hong Kong 13-tile Mahjong**, with instant ruleset switching to learn **Japanese Riichi**, **Singaporean**, and **American** Mahjong.

---

## Features

- **4 Switchable Mahjong Rulesets**:
  - **Classic / Hong Kong (Default)** — 13-tile fundamentals, 4 sets + 1 pair, Flowers/Seasons, and Fan scoring.
  - **Japanese Riichi** — Yaku requirements, Riichi declaration, Dora indicators, Red 5s (Akadora), and Furiten warnings.
  - **Singaporean** — Flowers, Seasons, and 4 Animal tiles (Cat, Mouse, Rooster, Centipede), instant replacement draws, Tai scoring (5-Tai cap), and Shooter (Bao) rules.
  - **American (Beginner Card)** — Curated beginner practice patterns, 8 wild Jokers (with Pung/Kong/Quint rules), and an optional guided Charleston pass.
- **Custom Tactile SVG Tiles**: Crisp, scalable vector artwork for every tile on a classic emerald felt table, paired with a one-tap **Beginner Labels** toggle (`1D`, `5B`, `9C`, `E`, etc.) in the header.
- **Interactive Learning Path (`Learn`)**: 6 bite-sized units with a tap-to-inspect Tile Explorer, Meld Sandbox, dynamic Ruleset Deep Dive, check-in quizzes, and persistent `localStorage` progress per ruleset.
- **5 Practice Drills (`Drills`)**: *Tile Spotter*, *Meld Builder*, *Win or Not?*, *Find the Wait (Tenpai)*, and *Best Discard* with accuracy and streak tracking.
- **Guided Practice Table (`Play`)**: Playable 4-seat table against 3 approachable AI bots featuring:
  - **Coach Hint** button highlighting the recommended discard with plain-English reasoning
  - Live **Tenpai** waiting-tile strip (and closest American Card pattern tracker)
  - **Near-Win** preset hands so beginners can immediately practice calling tiles and winning
  - Two-tap discard confirmation for mobile ergonomics, **Undo Last Turn**, and round-end score breakdowns
- **Pocket Reference (`Guide`)**: Winning hand diagrams, interactive tile chart, side-by-side ruleset comparison, and searchable glossary.
- **Installable Offline PWA**: Includes `manifest.webmanifest`, PNG/SVG icons, and an offline-first Service Worker (`sw.js`), plus optional synthesized Web Audio API tile sound effects.

---

## Getting Started

Because the app uses native ES Modules (`<script type="module">`) and a Service Worker, serve the repository over any local static HTTP server rather than opening `index.html` directly via `file://`.

### Option 1: Python

```bash
python -m http.server 8080
```

### Option 2: Node.js (`npx`)

```bash
npx serve .
```

### Option 3: Windows PowerShell (no installs required)

```powershell
# Using VS Code Live Server, or a lightweight .NET HttpListener on http://localhost:8080/
$root = (Get-Location).Path
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add('http://localhost:8080/')
$listener.Start()
Write-Host 'Serving at http://localhost:8080/ (Ctrl+C to stop)'
$mime = @{ '.html'='text/html'; '.css'='text/css'; '.js'='application/javascript'; '.webmanifest'='application/manifest+json'; '.svg'='image/svg+xml'; '.png'='image/png' }
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $rel = $ctx.Request.Url.AbsolutePath.TrimStart('/')
  if (-not $rel) { $rel = 'index.html' }
  $path = Join-Path $root ($rel -replace '/', '\')
  if ((Test-Path $path) -and -not (Get-Item $path).PSIsContainer) {
    $ext = [System.IO.Path]::GetExtension($path).ToLower()
    $ctx.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
    $bytes = [System.IO.File]::ReadAllBytes($path)
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $ctx.Response.StatusCode = 404
  }
  $ctx.Response.Close()
}
```

Then open `http://localhost:8080/` in your browser (or install it to your home screen on mobile).

---

## Running Engine Tests

With your local server running, open:

```text
http://localhost:8080/js/tests/engine.test.html
```

This runs the zero-dependency browser test suite covering hand decomposition (4 sets + 1 pair, Seven Pairs, Thirteen Orphans), Tenpai wait calculation, Riichi Yaku & Furiten, Singaporean Tai capping, American Joker validation, Undo snapshots, and 20 full simulated rounds across all 4 rulesets.

---

## Project Structure

```text
mahjong-tutorial/
├── index.html                  # App shell, header, bottom nav, native <dialog> modals
├── 404.html                    # Custom 404 page
├── _headers                    # Cloudflare security headers (CSP, COOP, cache control)
├── .assetsignore               # Excludes dev/test/doc files from Cloudflare static asset deploys
├── wrangler.jsonc              # Cloudflare Workers Static Assets config (serves 404.html)
├── manifest.webmanifest        # PWA manifest
├── sw.js                       # Offline-first Service Worker
├── icons/                      # SVG & PNG PWA app icons (192x192, 512x512)
├── css/
│   ├── tokens.css              # Emerald felt & ivory tile design tokens
│   ├── base.css                # Layout shell, header, bottom navigation, buttons, modals
│   ├── tiles.css               # 3D tile styling & CSS-only Beginner Labels toggle
│   └── views.css               # Styles for Learn, Drills, Play Table, and Guide
└── js/
    ├── app.js                  # Entry point, hash router, modals, PWA install & SW registration
    ├── state.js                # LocalStorage persistence for settings, lessons, and drill stats
    ├── audio.js                # Synthesized Web Audio tile clacks & chimes
    ├── tiles/
    │   ├── catalog.js          # Canonical tile definitions, sorting & deck builder
    │   └── renderer.js         # Custom inline SVG renderer for all tile suits & bonus tiles
    ├── rulesets/
    │   ├── index.js            # Ruleset registry
    │   ├── classic-hk.js       # Classic / Hong Kong 13-tile ruleset
    │   ├── riichi.js           # Japanese Riichi ruleset
    │   ├── singapore.js        # Singaporean ruleset
    │   └── american.js         # American 14-tile ruleset & curated beginner patterns
    ├── engine/
    │   ├── evaluator.js        # Win detection, Tenpai waits, scoring & Coach advisor
    │   └── game.js             # 4-seat game state machine, claims, undo & AI bots
    ├── views/
    │   ├── learn.js            # Interactive lessons & quizzes
    │   ├── drills.js           # 5 interactive practice drills
    │   ├── play.js             # Guided emerald practice table
    │   └── reference.js        # Pocket Guide (hands, tile chart, comparison, glossary)
    └── tests/
        └── engine.test.html    # Browser-based engine test suite
```

---

## License

This project is licensed under the MIT License — see [LICENSE](./LICENSE) for details.
