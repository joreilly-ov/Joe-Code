const refreshButton = document.querySelector('#refresh');
const state = document.querySelector('#state');
const lastFetched = document.querySelector('#last-fetched');
const message = document.querySelector('#message');
const clients = document.querySelector('#clients');
const diagnostics = document.querySelector('#diagnostics');

let lastResult = { clients: [] };
const staleAfterMs = 24 * 60 * 60 * 1000;
const filterInputs = ['#f-client', '#f-prod', '#f-test', '#f-tablets', '#f-stb', '#f-tv', '#f-aio', '#f-dds', '#f-dwb'].map((s) => document.querySelector(s));
const [fClient, fProd, fTest, fTablets, fStb, fTv, fAio, fDds, fDwb] = filterInputs;
const fCount = document.querySelector('#f-count');
for (const input of filterInputs) input.addEventListener('input', () => render(lastResult));
document.querySelector('#f-clear').addEventListener('click', () => {
  for (const input of filterInputs) {
    if (input.type === 'checkbox') input.checked = false;
    else input.value = '';
  }
  render(lastResult);
});

function hasCount(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0;
}

function matches(client) {
  const has = (field, term) => !term.trim() || String(field || '').toLowerCase().includes(term.trim().toLowerCase());
  return has(client.name, fClient.value)
    && has(client.productionVersion, fProd.value)
    && has(client.testVersion, fTest.value)
    && (!fTablets.checked || hasCount(client.tabletsCount))
    && (!fStb.checked || hasCount(client.stbCount))
    && (!fTv.checked || hasCount(client.tvCount))
    && (!fAio.checked || hasCount(client.aioCount))
    && (!fDds.checked || hasCount(client.ddsCount))
    && (!fDwb.checked || hasCount(client.dwbDeviceCount));
}

refreshButton.addEventListener('click', refresh);
loadLastState();

async function loadLastState() {
  try {
    const response = await fetch('/api/clients');
    if (!response.ok) throw new Error('Unable to load saved client data.');
    const result = await response.json();
    if (result.clients?.length) {
      render(result);
      const age = formatAge(result.fetchedAt);
      const stale = result.fetchedAt && Date.now() - new Date(result.fetchedAt).getTime() > staleAfterMs;
      state.textContent = stale ? 'Saved data is stale' : 'Showing saved data';
      const verificationNote = result.completeness === 'unverified'
        ? 'Completeness of this older snapshot could not be verified. '
        : '';
      message.textContent = `${verificationNote}Showing saved data${age ? ` fetched ${age} ago` : ''}, not live. Press Refresh data to update.`;
      message.hidden = false;
    } else {
      state.textContent = 'No saved data';
    }
  } catch (error) {
    state.textContent = 'Unable to load saved data';
    message.textContent = error.message;
    message.hidden = false;
  }
}

function formatAge(timestamp) {
  const fetchedAt = timestamp ? new Date(timestamp).getTime() : NaN;
  if (!Number.isFinite(fetchedAt)) return '';

  const elapsedMs = Math.max(0, Date.now() - fetchedAt);
  if (elapsedMs < 60 * 60 * 1000) return 'less than an hour';
  if (elapsedMs < 24 * 60 * 60 * 1000) return `${Math.floor(elapsedMs / (60 * 60 * 1000))} hours`;
  const days = Math.floor(elapsedMs / (24 * 60 * 60 * 1000));
  return `${days} day${days === 1 ? '' : 's'}`;
}

async function refresh() {
  refreshButton.disabled = true;
  state.textContent = 'Opening OVCD and collecting Live clients...';
  message.hidden = true;

  try {
    const response = await fetch('/api/refresh', { method: 'POST' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || 'Refresh failed.');
    if (!Array.isArray(result.clients)) {
      throw new Error(result.message || 'Refresh did not return client data.');
    }
    render(result);
    if (result.refreshStatus !== 'complete') {
      state.textContent = result.fromSnapshot
        ? 'Refresh incomplete — showing saved data'
        : 'Refresh incomplete';
    } else {
      state.textContent = `${result.clients.length} Live clients verified`;
    }
  } catch (error) {
    state.textContent = 'Refresh failed';
    message.textContent = error.message;
    message.hidden = false;
  } finally {
    refreshButton.disabled = false;
  }
}

function render(result) {
  lastResult = result;
  const allClients = Array.isArray(result.clients) ? result.clients : [];
  const clientList = allClients.filter(matches);
  fCount.textContent = `${clientList.length} of ${allClients.length}`;
  clients.replaceChildren();
  if (!clientList.length) {
    const row = document.createElement('tr');
    row.className = 'empty';
    row.innerHTML = `<td colspan="11">${allClients.length ? 'No clients match the filters.' : 'No Live clients detected.'}</td>`;
    clients.append(row);
  }
  for (const client of clientList) {
    const row = document.createElement('tr');
    for (const value of [
      client.name,
      client.productionVersion,
      client.productionDate,
      client.testVersion,
      client.testDate,
      client.tabletsCount,
      client.stbCount,
      client.tvCount,
      client.aioCount,
      client.ddsCount,
      client.dwbDeviceCount
    ]) {
      const cell = document.createElement('td');
      cell.textContent = value || '—';
      row.append(cell);
    }
    clients.append(row);
  }
  if (result.message) {
    message.textContent = result.message;
    message.hidden = false;
  } else {
    message.textContent = '';
    message.hidden = true;
  }
  const fetchedLabel = result.fetchedAt ? `Fetched ${new Date(result.fetchedAt).toLocaleString()}` : '';
  const savedLabel = result.snapshotSavedAt ? `Saved ${new Date(result.snapshotSavedAt).toLocaleString()}` : '';
  lastFetched.textContent = [fetchedLabel, savedLabel].filter(Boolean).join(' · ');
  diagnostics.textContent = JSON.stringify(result.diagnostics || {}, null, 2);
}