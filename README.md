# VidCV - One-Page Video CV Website

VidCV is a fast, modern one-page website where candidates can build a polished Video CV and share it as one link.

## What is built

- Marketing-style landing page sections (hero, features, how-it-works, FAQ)
- Interactive Video CV builder form
- Live preview card that updates instantly
- YouTube and Vimeo embed support
- Direct video URL and local uploaded video preview support
- Autosave with `localStorage`
- Share link generator (`?cv=...`) for simple profile sharing
- Mobile responsive design
- Basic SEO and social metadata

## Files

- `index.html` - full one-page website structure and content
- `styles.css` - visual design system and responsive styles
- `app.js` - all interactive builder logic

## Run locally

Because this is a static website, you can open `index.html` directly in a browser.

For a local server:

```bash
python3 -m http.server 8080
```

Then open: `http://localhost:8080`

## Deploy to your domain (VidCV)

Any static hosting works:

- Cloudflare Pages
- Netlify
- Vercel (static)
- GitHub Pages
- Traditional cPanel hosting

Upload these files to your web root:

- `index.html`
- `styles.css`
- `app.js`

## Product ideas you can add next

1. Public profile routes: `/u/username`
2. Template themes (minimal, creative, corporate)
3. Recruiter analytics (views, watch rate, clicks)
4. AI script helper for writing a 60-second intro
5. Download PDF + QR code linked to Video CV
6. Candidate profile image and project gallery
7. Custom domain per user (`name.vidcv.com`)
8. Privacy controls (public/unlisted/password-protected)

## Notes

- Uploaded local video preview is browser-local only and intentionally not packed into share links.
- Share links include textual profile data, so very long profiles may exceed URL length limits.
