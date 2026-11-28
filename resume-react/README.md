# asaflopez.com

Personal resume site. React 19 + Vite + SCSS, single page, English/Spanish.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest
```

## Content

All copy lives in `src/content/`:

- `profile.js` — name, email, phone, LinkedIn, photo and CV paths (same in both languages)
- `en.js` / `es.js` — every visible string; both files must keep the same shape (a test enforces it)

## Contact form

The form posts to `public/contact.php`, which ships inside `dist/` and mails each
message with PHP's `mail()`. The recipient (`TO`) and sender (`FROM`) are constants
at the top of that file; keep `FROM` on the site's own domain so the mail is not
flagged as spoofed. No API key or `.env` file is needed.

`npm run dev` and `npm run preview` do not run PHP, so sending only works on the
server (or any local PHP server pointed at `dist/`).

## Security headers

`public/.htaccess` ships inside `dist/` and makes Apache/LiteSpeed redirect to HTTPS,
block dotfiles and send a Content-Security-Policy plus the usual hardening headers.

The CSP allows the one-line theme script in `index.html` by its sha256. If you edit
that script, update the hash in `.htaccess` — `npm test` fails until they match.
If you add a third-party service (analytics, another form provider), add its domain
to the matching CSP directive or the browser will block it.

## Release checklist

1. `public/Asaf_Lopez_CV.pdf` exists and is the current CV.
2. `npm test` passes, then `npm run build`.
3. Upload the **contents** of `dist/` to `public_html` on Banahosting (cPanel File Manager or FTP),
   including the hidden `.htaccess` (enable "Show Hidden Files" in File Manager).
4. Send a test message from the live site and confirm it lands in the inbox (not spam)
   with reply-to set to the sender.
5. Open `http://asaflopez.com` and confirm it redirects to `https://`; check the headers at
   [securityheaders.com](https://securityheaders.com/?q=asaflopez.com).
