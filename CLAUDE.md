# Laqta (لقطة)

Free, in-browser video editor that prepares videos for TikTok (9:16). Live at https://laqtavideo.com, deployed on Vercel from this repo. Arabic-first (RTL) with an English toggle.

## Stack

- Plain static site: HTML, CSS and vanilla JavaScript. No framework, no bundler, no `package.json`, no build step, no tests.
- Every file at the repo root is served as-is. Vercel deploys on push; `vercel.json` only sets security headers.
- One external runtime dependency: `mediabunny` loaded with dynamic `import()` from jsDelivr (`MB_URL` in `app.js`) for fast MP4 export.

## Files

- `index.html` — the editor page: all CSS inline in `<style>`, the markup, then `assistant.js`, `app.js`, `ads.js`.
- `app.js` — the whole editor in one IIFE: clips/trim/order, canvas preview (`draw`, `tick`), overlays (text, flags, stickers, images, covers, frames, filters), music, and export.
  - UI strings live in the `L` object (`L.ar` and `L.en`); read them with `t(key)`. **Add every new string to both `ar` and `en`.**
  - App state is the `S` object.
  - Export: WebCodecs (`VideoEncoder`) + mediabunny for fast MP4 when available, else `MediaRecorder` on `cv.captureStream()` (H.264/MP4 preferred, honest codec warning otherwise).
- `assistant.js` — "Laqta Assistant": parses typed Arabic edit requests into intents (`LaqtaAssist.parse`). It only parses text; `app.js` applies the intents.
- `product-ad.js` / `product-ad.css` — the assistant hub behind the pink button and "Turn your product into an ad": local cut-out, drawn scenes or an uploaded background, composed on a canvas. `app.js` passes it a small bridge; without the file the text assistant still works. AI background generation is off (`AI_ON`) and its card is hidden.
- `ads.js` — loads AdSense only when a real `ca-pub-…` ID is in `<meta name="google-adsense-account">`; manual units need `<meta name="laqta-ad-slot">`.
- Content pages: `about.html`, `contact.html`, `privacy.html`, `guides.html`, `guide-*.html` (Arabic how-tos with an English section). Each has its own inline CSS, canonical URL, AdSense tag and Vercel Analytics script.
- SEO/PWA: `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, icons, `og.png`, `ads.txt`, `google8c175729d01e102d.html` (Search Console verification — do not delete).

## Conventions

- Keep the no-build, no-dependency setup. Don't add npm, frameworks or bundlers unless asked.
- Code style in `app.js` is compact (short helpers like `$`, `mk`, `t`, `clamp`; many statements per line). Match it.
- Pages are `lang="ar" dir="rtl"`; keep RTL layout working. Brand colors: night `#12121a`, gold `#d9ae52`, rose `#ea5a92`.
- When adding a public page: add a canonical URL, the AdSense and Vercel Analytics tags (copy from an existing guide), and a `sitemap.xml` entry.
- Privacy: the editor processes video locally in the browser; don't add uploads or tracking without updating `privacy.html`.
- Commit messages: one plain sentence in the imperative, describing the user-visible change (e.g. "Add a Share to Instagram button on the export-done screen").

## Checking changes

No test suite. To try the app locally, serve the folder statically, e.g. `python3 -m http.server 8000`, and open http://localhost:8000. Check both Arabic and English, and a phone-sized viewport.
