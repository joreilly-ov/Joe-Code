const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const {
  areDetailsComplete,
  isListComplete,
  isSafeRefreshRequest,
  parseClient,
  parseEnvironmentDetails,
  sanitizeResult
} = require('./client-data');

const app = express();
const port = Number(process.env.PORT || 4177);
const siteUrl = process.env.OVCD_URL || 'https://ovcd.oneviewhealthcare.com/Clients?liveStatus=Live&isSite=true&includedInStats=true';
const profileDir = path.join(__dirname, '.playwright-profile');
const snapshotPath = path.join(__dirname, 'data', 'last-good-state.json');

let browserContext;
let lastResult = loadLastGoodResult();
let refreshPromise = null;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/status', (_request, response) => {
  response.json({
    siteUrl,
    refreshing: Boolean(refreshPromise),
    lastFetchedAt: lastResult?.fetchedAt || null,
    clientCount: lastResult?.clients?.length || 0,
    refreshStatus: lastResult?.refreshStatus || null,
    completeness: lastResult?.completeness || null,
    message: lastResult?.message || null
  });
});

app.get('/api/clients', (_request, response) => {
  response.json(lastResult || sanitizeResult({
    clients: [],
    fetchedAt: null,
    message: 'No data fetched yet.'
  }));
});

app.post('/api/refresh', async (request, response) => {
  if (!isSafeRefreshRequest(request.get('host'), request.get('origin'), port)) {
    response.status(403).json({ message: 'Refresh request rejected.' });
    return;
  }

  if (refreshPromise) {
    response.status(202).json({ message: 'A refresh is already running.' });
    return;
  }

  refreshPromise = refreshClients().finally(() => {
    refreshPromise = null;
  });

  try {
    response.json(await refreshPromise);
  } catch (error) {
    console.error('OVCD refresh failed.', error);
    lastResult = sanitizeResult({
      ...(lastResult || {}),
      clients: lastResult?.clients || [],
      message: 'Refresh failed. Showing saved data if available.',
      refreshStatus: 'failed',
      fromSnapshot: Boolean(lastResult),
      diagnostics: lastResult?.diagnostics || {}
    });
    response.status(500).json(lastResult);
  }
});

async function getContext() {
  if (!browserContext) {
    browserContext = await chromium.launchPersistentContext(profileDir, {
      channel: 'msedge',
      headless: false,
      viewport: { width: 1440, height: 1000 },
      acceptDownloads: false
    });
  }
  return browserContext;
}

async function waitForNetworkIdle(page) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 });
  } catch (error) {
    if (error.name !== 'TimeoutError') {
      throw error;
    }
    console.warn('OVCD page did not reach network idle before timeout; continuing to inspect it.');
  }
}

async function refreshClients() {
  const context = await getContext();
  const page = context.pages()[0] || await context.newPage();

  await page.goto(siteUrl, { waitUntil: 'domcontentloaded' });
  await waitForNetworkIdle(page);
  await page.waitForTimeout(5000);

  const showSelectIndex = await page.locator('select').evaluateAll((selects) => selects.findIndex((select) =>
    [...select.options].some((option) => option.textContent.trim() === '100')
  ));
  let pageSize = null;
  if (showSelectIndex >= 0) {
    const pageSizeSelect = page.locator('select').nth(showSelectIndex);
    await pageSizeSelect.selectOption({ label: '100' });
    await page.waitForTimeout(500);
    pageSize = await pageSizeSelect.evaluate((select) => Number(select.value));
  }

  const snapshot = await page.evaluate(() => {
    const clean = (value) => (value || '').replace(/\s+/g, ' ').trim();
    const tableRows = [...document.querySelectorAll('tr')];
    const rows = tableRows.map((row) => clean(row.innerText)).filter(Boolean);
    const rowDetails = tableRows
      .map((row) => [...row.querySelectorAll('th, td')].map((cell) => clean(cell.innerText)))
      .filter((cells) => cells.some((cell) => /\blive\b/i.test(cell)));
    const rowRecords = tableRows
      .map((row) => {
        const cells = [...row.querySelectorAll('th, td')].map((cell) => clean(cell.innerText));
        const detailLink = [...row.querySelectorAll('a[href*="/Clients/Details/"]')][0];
        return { cells, detailUrl: detailLink?.href || '' };
      })
      .filter((record) => /\blive\b/i.test(record.cells[4] || ''));
    const cards = [...document.querySelectorAll('[role="row"], [role="listitem"], article, .card')]
      .map((item) => clean(item.innerText))
      .filter(Boolean);
    const bodyText = clean(document.body.innerText);
    const countMatch = bodyText.match(/(?:showing\s+)?\d+\s*(?:-|–|to)\s*\d+\s+of\s+(\d+)\b/i);
    const nextControl = [...document.querySelectorAll('a, button, [role="button"]')].find((item) =>
      /next/i.test(`${item.getAttribute('aria-label') || ''} ${item.getAttribute('title') || ''} ${clean(item.innerText)}`)
    );
    const nextPageAvailable = nextControl
      ? !(nextControl.disabled
        || nextControl.getAttribute('aria-disabled') === 'true'
        || /\bdisabled\b/i.test(String(nextControl.className)))
      : null;

    return {
      rows: [...new Set([...rows, ...cards])],
      rowDetails,
      rowRecords,
      expectedRowCount: countMatch ? Number(countMatch[1]) : null,
      nextPageAvailable
    };
  });

  const pageTitle = await page.title();
  const isMicrosoftSignIn = /login\.microsoftonline\.com/i.test(page.url()) || /sign in to your account/i.test(pageTitle);
  const candidates = snapshot.rows.filter((text) => /\blive\b/i.test(text));
  const clients = snapshot.rowDetails.length
    ? snapshot.rowDetails
        .filter((cells) => /\blive\b/i.test(cells[4] || ''))
        .map((cells) => parseClient(cells.join(' '), cells))
    : candidates.map(parseClient);

  const clientsByName = new Map();
  for (const client of clients) {
    const matches = clientsByName.get(client.name) || [];
    matches.push(client);
    clientsByName.set(client.name, matches);
  }

  let detailsAttempted = 0;
  let detailsFailed = 0;
  let detailsSkipped = 0;
  const detailPage = await context.newPage();
  try {
    for (const record of snapshot.rowRecords) {
      const matchingClients = clientsByName.get(record.cells[0]) || [];
      const client = matchingClients.shift();
      if (!client || !record.detailUrl) {
        detailsSkipped += 1;
        continue;
      }

      detailsAttempted += 1;
      try {
        await detailPage.goto(record.detailUrl, { waitUntil: 'domcontentloaded' });
        await waitForNetworkIdle(detailPage);
        await detailPage.waitForTimeout(500);
        const detailTitle = await detailPage.title();
        if (/login\.microsoftonline\.com/i.test(detailPage.url()) || /sign in to your account/i.test(detailTitle)) {
          detailsFailed += 1;
          continue;
        }
        const detailText = await detailPage.locator('body').innerText();
        const detail = parseEnvironmentDetails(detailText);
        if (!Object.values(detail).some(Boolean)) {
          detailsFailed += 1;
          continue;
        }
        for (const [field, value] of Object.entries(detail)) {
          if (value) {
            client[field] = value;
          }
        }
      } catch (error) {
        detailsFailed += 1;
        console.warn('Unable to collect a client detail page.', error.message);
      }
    }
  } finally {
    await detailPage.close();
  }

  if (clients.length > snapshot.rowRecords.length) {
    detailsSkipped += clients.length - snapshot.rowRecords.length;
  }

  const listComplete = isListComplete({
    pageSize,
    rowCount: clients.length,
    expectedRowCount: snapshot.expectedRowCount,
    nextPageAvailable: snapshot.nextPageAvailable
  });
  const detailsComplete = areDetailsComplete({
    clientCount: clients.length,
    detailRowCount: snapshot.rowRecords.length,
    attempted: detailsAttempted,
    failed: detailsFailed,
    skipped: detailsSkipped
  });
  const complete = !isMicrosoftSignIn && listComplete && detailsComplete;
  const diagnostics = {
    listRowCount: clients.length,
    expectedRowCount: snapshot.expectedRowCount,
    pageSize,
    nextPageAvailable: snapshot.nextPageAvailable,
    detailsAttempted,
    detailsFailed,
    detailsSkipped
  };
  const message = isMicrosoftSignIn
    ? 'SSO is required. Complete sign-in in the Playwright browser window, then press Refresh data again.'
    : !clients.length
      ? 'No Live client rows were detected. The site may still need SSO or its selectors may need updating.'
      : !listComplete
        ? 'The client list may be incomplete or pagination could not be verified. No new snapshot was saved.'
        : !detailsComplete
          ? 'Some client detail pages could not be collected. No new snapshot was saved.'
          : null;

  if (complete) {
    lastResult = saveLastGoodResult({
      clients,
      fetchedAt: new Date().toISOString(),
      message: null,
      refreshStatus: 'complete',
      completeness: 'complete',
      fromSnapshot: false,
      diagnostics
    });
    return lastResult;
  }

  if (lastResult) {
    lastResult = sanitizeResult({
      ...lastResult,
      message: `${message} Showing the last saved snapshot.`,
      refreshStatus: 'incomplete',
      fromSnapshot: true,
      diagnostics
    });
    return lastResult;
  }

  return sanitizeResult({
    clients: [],
    fetchedAt: null,
    message,
    refreshStatus: 'incomplete',
    completeness: 'incomplete',
    diagnostics
  });
}

function loadLastGoodResult() {
  try {
    const saved = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
    if (!Array.isArray(saved.clients) || !saved.clients.length) {
      return null;
    }

    const sanitized = sanitizeResult({
      ...saved,
      completeness: saved.completeness || 'unverified',
      fromSnapshot: true
    });
    const legacyDataPresent = saved.clients.some((client) => Object.hasOwn(client, 'sourceText'))
      || ['pageTextSample', 'sampleRows', 'rowDetails', 'pageTitle', 'currentUrl']
        .some((field) => Object.hasOwn(saved.diagnostics || {}, field));
    if (legacyDataPresent) {
      writeSnapshot(sanitized);
    }
    return sanitized;
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Unable to read the saved OVCD snapshot.', error);
    }
    return null;
  }
}

function writeSnapshot(result) {
  fs.mkdirSync(path.dirname(snapshotPath), { recursive: true });
  const temporaryPath = `${snapshotPath}.${process.pid}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(sanitizeResult(result), null, 2));
  fs.renameSync(temporaryPath, snapshotPath);
}

function saveLastGoodResult(result) {
  const snapshotSavedAt = new Date().toISOString();
  const saved = sanitizeResult({ ...result, snapshotSavedAt });
  writeSnapshot(saved);
  return saved;
}

app.listen(port, '127.0.0.1', () => {
  console.log(`OVCD Live Client Viewer running at http://127.0.0.1:${port}`);
});

process.on('SIGINT', async () => {
  await browserContext?.close();
  process.exit(0);
});
