# OVCD Live Client Viewer

Local-only viewer for Live clients from the OVCD Clients directory.

## Run

```powershell
cd .\ovcd-live-client-viewer
npm install
npm start
```

Microsoft Edge must be installed. Open `http://127.0.0.1:4177` and choose **Refresh data**. A visible Edge window opens using the local `.playwright-profile` folder. Complete SSO there if prompted, then press **Refresh data** again; the session is retained for later refreshes.

The normal Edge profile is intentionally not modified or read. The viewer keeps its own Playwright session and saves the latest complete client result to the ignored `data/last-good-state.json` file. Raw page text and source rows are not retained in API responses or snapshots. The local browser profile and cached client data are ignored by Git.

Each refresh sets the Live client list page size to 100, verifies the visible row count against the site's total when available, checks for another page, then visits each client's detail page to collect PROD and TEST version numbers plus their last installed/upgraded dates. Refreshing is sequential and may take a few minutes. It does not yet traverse multiple list pages: if a further page is indicated or completeness cannot be verified, the refresh is marked incomplete and the previous complete snapshot is retained. Detail-page failures also prevent a new snapshot from replacing the last complete one. The **Fetch diagnostics** section shows counts and completeness checks only.

If the browser is already authenticated, the refresh runs unattended. If SSO is required, complete sign-in in the visible Playwright window and press **Refresh data** again. TEST values are only available when the corresponding detail page exposes them; missing values remain blank. Saved results show their age and are marked stale after 24 hours. Refresh requests are accepted only from the local viewer origin.

## Filters

A filter bar above the table narrows the list in the browser; no refresh is needed and filters combine (AND):

- **Client name**, **Prod version**, **Test version**: case-insensitive "contains" text matches (for example `4.2` matches any version containing 4.2).
- **Has tablets / STBs / TVs / AIOs / DDS / DWB devices**: hides clients whose count is blank or zero.
- **Clear** resets all filters. A counter shows how many clients match (for example `12 of 40`).

Filters stay applied after **Refresh data**.

## Checks and dependency audit

From this directory, run:

```powershell
npm test
npm run check
npm run audit
```

`npm run check` includes syntax checks and the parser, completeness, sanitization, and refresh-origin tests. `npm run audit` checks production dependencies against the npm advisory database.
