const clientFields = [
  'name',
  'status',
  'productionVersion',
  'productionDate',
  'testVersion',
  'testDate',
  'tabletsCount',
  'stbCount',
  'tvCount',
  'aioCount',
  'ddsCount',
  'dwbDeviceCount'
];

const diagnosticNumberFields = [
  'listRowCount',
  'expectedRowCount',
  'pageSize',
  'detailsAttempted',
  'detailsFailed',
  'detailsSkipped'
];

function parseClient(text, cells = []) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  const versionMatches = [...normalized.matchAll(/(?:prod(?:uction)?|test)\s*(?:version|ver(?:sion)?)?\s*[:#-]?\s*([0-9][\w.-]*)/gi)];
  const dateMatches = [...normalized.matchAll(/(?:last\s+)?(?:installed|upgraded|install|upgrade)[^0-9]*(\d{1,4}[\/.-]\d{1,2}[\/.-]\d{1,4}|\d{1,2}\s+[A-Za-z]{3,9}\s+\d{2,4}|[A-Za-z]{3,9}\s+\d{1,2},?\s+\d{2,4})/gi)];
  const name = normalized.split(/\b(?:live|prod(?:uction)?|test)\b/i)[0].replace(/[|,:;-]+$/, '').trim();

  return {
    name: cells[0] || name || normalized.slice(0, 100),
    status: 'Live',
    productionVersion: cells[2] || versionMatches.find((match) => /prod/i.test(match[0]))?.[1] || '',
    productionDate: dateMatches[0]?.[1] || '',
    testVersion: versionMatches.find((match) => /test/i.test(match[0]))?.[1] || '',
    testDate: dateMatches[1]?.[1] || ''
  };
}

function parseEnvironmentDetails(text) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  const production = normalized.match(/PROD Environment.*?Prod Version Number\s+([^\s]+).*?Last Installed\/Upgraded Date\s+([^\s]+)/i);
  const test = normalized.match(/TEST Environment.*?TEST Version Number\s+([^\s]+).*?Last Installed\/Upgraded Date\s+([^\s]+)/i);
  const count = (label) => normalized.match(new RegExp(`${label}\\s*[:#-]?\\s*(\\d+)`, 'i'))?.[1] || '';

  return {
    productionVersion: production?.[1] || '',
    productionDate: production?.[2] || '',
    testVersion: test?.[1] || '',
    testDate: test?.[2] || '',
    tabletsCount: count('Tablets Count'),
    stbCount: count('STB Count'),
    tvCount: count('TV Count'),
    aioCount: count('AIO Count'),
    ddsCount: count('DDS Count'),
    dwbDeviceCount: count('DWB Device Count')
  };
}

function isListComplete({ pageSize, rowCount, expectedRowCount, nextPageAvailable }) {
  if (!Number.isInteger(rowCount) || rowCount < 1 || nextPageAvailable === true) {
    return false;
  }

  if (Number.isInteger(expectedRowCount) && expectedRowCount >= 0) {
    return rowCount === expectedRowCount;
  }

  return nextPageAvailable === false || (pageSize === 100 && rowCount < 100);
}

function areDetailsComplete({ clientCount, detailRowCount, attempted, failed, skipped }) {
  return Number.isInteger(clientCount)
    && clientCount > 0
    && detailRowCount === clientCount
    && attempted === clientCount
    && failed === 0
    && skipped === 0;
}

function isSafeRefreshRequest(hostHeader, originHeader, configuredPort) {
  if (!hostHeader) {
    return false;
  }

  let requestUrl;
  try {
    requestUrl = new URL(`http://${hostHeader}`);
  } catch (_error) {
    return false;
  }

  const validHost = ['127.0.0.1', 'localhost'].includes(requestUrl.hostname.toLowerCase());
  const validPort = Number(requestUrl.port || 80) === Number(configuredPort);
  if (!validHost || !validPort || requestUrl.pathname !== '/' || requestUrl.search || requestUrl.hash) {
    return false;
  }

  if (!originHeader) {
    return false;
  }

  try {
    const originUrl = new URL(originHeader);
    return originUrl.protocol === 'http:'
      && originUrl.origin === originHeader
      && originUrl.host.toLowerCase() === requestUrl.host.toLowerCase();
  } catch (_error) {
    return false;
  }
}

function sanitizeResult(result) {
  const clients = Array.isArray(result?.clients)
    ? result.clients.map((client) => Object.fromEntries(clientFields.map((field) => [
      field,
      String(client?.[field] || '')
    ])))
    : [];
  const diagnostics = {};

  for (const field of diagnosticNumberFields) {
    const value = result?.diagnostics?.[field];
    diagnostics[field] = Number.isInteger(value) && value >= 0 ? value : null;
  }
  diagnostics.nextPageAvailable = typeof result?.diagnostics?.nextPageAvailable === 'boolean'
    ? result.diagnostics.nextPageAvailable
    : null;

  return {
    clients,
    fetchedAt: typeof result?.fetchedAt === 'string' ? result.fetchedAt : null,
    snapshotSavedAt: typeof result?.snapshotSavedAt === 'string' ? result.snapshotSavedAt : null,
    message: typeof result?.message === 'string' ? result.message : null,
    refreshStatus: ['complete', 'incomplete', 'failed'].includes(result?.refreshStatus)
      ? result.refreshStatus
      : 'incomplete',
    completeness: ['complete', 'incomplete', 'unverified'].includes(result?.completeness)
      ? result.completeness
      : 'unverified',
    fromSnapshot: Boolean(result?.fromSnapshot),
    diagnostics
  };
}

module.exports = {
  areDetailsComplete,
  isListComplete,
  isSafeRefreshRequest,
  parseClient,
  parseEnvironmentDetails,
  sanitizeResult
};
