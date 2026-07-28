# BaoOrigin website

Static first-version website for BaoOrigin, a China sourcing and supplier verification consultancy for European businesses.

## Local preview

Run a static server from this directory, for example:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Launch follow-up

- Add the final LinkedIn company/founder links.
- Review the privacy page and add any legally required sole-trader details before launch.
- Add cookie consent only if optional analytics or marketing technology is introduced.
- Replace the field-notes placeholder with the first verified factory report when ready.

The hero image was generated specifically for this project using the built-in image generation workflow. The saved project asset is `assets/baoorigin-factory-visit.png`.

## Google Search Console

The Search Console and Site Verification APIs use the encrypted, host-bound
credential named `baoorigin-search-console`. No credential is stored in this
repository.

```bash
npm run gsc:status
npm run gsc:queries -- 28
```
