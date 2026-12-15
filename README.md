# CXRPOS (`v1.0.1`)

**2D Bioluminescent Spatial Knowledge Graph & Game-Dev Second Brain** built with zero-build-step ES6+ Modules, Modular CSS3, and a 60 FPS HTML5 2D Canvas engine.

## Features
- **60 FPS 2D Optical Canvas (`js/renderer.js`):** Deep obsidian spatial grid, smooth radial gradient node auras (`createRadialGradient`), 1-hop hover neighbor illumination, tapered quadratic Bezier tendrils, directional light packets, and cursor-centered exponential zoom (`0.08x` – `4.5x`).
- **Force Physics & Manual-Only Pinning (`js/physics.js`):** Switch between `Constellation` (force-directed physics) and `Radial` (concentric root hierarchy). Dragging moves nodes temporarily and releases them back into live physics on `mouseup`; pinning is strictly manual via the Studio drawer's **Pin** toggle.
- **Obsidian-Grade Note & `[[WikiLink]]` Studio (`js/store.js` & `js/app.js`):** Write, Split, and Preview Markdown modes, live `[[` autocomplete, automatic node sprouting, incoming backlink tracking, undo/redo history, and 1-click **Export AI Context Pack** (`MASTER_CONTEXT.md`).
- **Direct Browser BYOK AI Co-Designer (`js/ai-agent.js`):** Connect Google Gemini, OpenAI, Anthropic Claude, or OpenRouter using your local API key to synthesize subsystems and spawn interconnected nodes via `cxrpos-actions`.
- **Public Onboarding & Release Notes (`js/changelog.js`):** First-visit Terms of Service & Local Storage notice plus an automatic white-on-black "What's New" modal.

## Deployment (GitHub Pages / Static Hosting)
Because CXRPOS uses native ES6 modules (`<script type="module">`), serve the repository over HTTP/HTTPS (such as GitHub Pages, Vercel, Netlify, or `npx serve .`) rather than opening `index.html` over `file://`.
