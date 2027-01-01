# Squiiids

Paste a YouTube, Vimeo or SoundCloud link and get its ID.

It began as an Express app for a class in 2021. This version is a static React app, so it can run on GitHub Pages with no server, no keys and no running costs.

## How it finds an ID

1. If the ID is in the link, it is read from the link (`src/readLink.js`).
2. If not, the browser asks Vimeo or SoundCloud for it directly (`src/lookUp.js`). Neither needs a key.

YouTube links with a name (`youtube.com/@harvard`, `/c/` or `/user/`) cannot be looked up this way. YouTube only answers with an API key or through a server, so the app shows where to copy the ID instead.

Vimeo users and channels come from Vimeo's old "simple" API, which could be switched off. If a service does not answer, the example links still work from saved answers, which are labeled as saved (`src/samples.js`).

## Run it

Needs Node 22.

```
npm install
npm run dev
npm test
npm run build
```

## Publishing

Pushing to `main` runs `.github/workflows/deploy.yml`, which publishes to GitHub Pages. In the repository settings, Pages must have its source set to GitHub Actions.

The branch `pre-ai` holds the code as it was before AI changes.

## Contact form
The Contact link opens the shared form in `public/contact-form.js`, kept the same on every site. Messages go through
Formspree (free plan).
