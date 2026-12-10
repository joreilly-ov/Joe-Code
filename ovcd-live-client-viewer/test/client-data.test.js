const test = require('node:test');
const assert = require('node:assert/strict');
const {
  areDetailsComplete,
  isListComplete,
  isSafeRefreshRequest,
  parseClient,
  parseEnvironmentDetails,
  sanitizeResult
} = require('../client-data');

test('parseClient keeps the displayed client fields without retaining source text', () => {
  const client = parseClient(
    'Adeney Private Hospital 2024.R1.H1 On-Prem Live',
    ['Adeney Private Hospital', 'On-Prem', '2024.R1.H1', '', 'Live']
  );

  assert.equal(client.name, 'Adeney Private Hospital');
  assert.equal(client.productionVersion, '2024.R1.H1');
  assert.equal(client.status, 'Live');
  assert.equal(Object.hasOwn(client, 'sourceText'), false);
});

test('parseEnvironmentDetails extracts environment versions, dates, and device counts', () => {
  const details = parseEnvironmentDetails(
    'PROD Environment Prod Version Number 2025.R3.0.6 Last Installed/Upgraded Date 2026-06-23 ' +
    'TEST Environment TEST Version Number 2025.R3.0.5 Last Installed/Upgraded Date 2026-06-20 ' +
    'Tablets Count: 117 STB Count: 12 TV Count: 0 AIO Count: 3 DDS Count: 4 DWB Device Count: 5'
  );

  assert.deepEqual(details, {
    productionVersion: '2025.R3.0.6',
    productionDate: '2026-06-23',
    testVersion: '2025.R3.0.5',
    testDate: '2026-06-20',
    tabletsCount: '117',
    stbCount: '12',
    tvCount: '0',
    aioCount: '3',
    ddsCount: '4',
    dwbDeviceCount: '5'
  });
});

test('isListComplete rejects unverified, truncated, and paginated lists', () => {
  assert.equal(isListComplete({
    pageSize: 100,
    rowCount: 52,
    expectedRowCount: 52,
    nextPageAvailable: false
  }), true);
  assert.equal(isListComplete({
    pageSize: 100,
    rowCount: 52,
    expectedRowCount: 53,
    nextPageAvailable: false
  }), false);
  assert.equal(isListComplete({
    pageSize: 100,
    rowCount: 100,
    expectedRowCount: null,
    nextPageAvailable: null
  }), false);
  assert.equal(isListComplete({
    pageSize: null,
    rowCount: 52,
    expectedRowCount: null,
    nextPageAvailable: null
  }), false);
  assert.equal(isListComplete({
    pageSize: 100,
    rowCount: 52,
    expectedRowCount: 52,
    nextPageAvailable: true
  }), false);
  assert.equal(isListComplete({
    pageSize: null,
    rowCount: 100,
    expectedRowCount: null,
    nextPageAvailable: false
  }), true);
});

test('areDetailsComplete rejects any missing or failed detail page', () => {
  assert.equal(areDetailsComplete({
    clientCount: 3,
    detailRowCount: 3,
    attempted: 3,
    failed: 0,
    skipped: 0
  }), true);
  assert.equal(areDetailsComplete({
    clientCount: 3,
    detailRowCount: 3,
    attempted: 2,
    failed: 0,
    skipped: 1
  }), false);
  assert.equal(areDetailsComplete({
    clientCount: 3,
    detailRowCount: 3,
    attempted: 3,
    failed: 1,
    skipped: 0
  }), false);
});

test('isSafeRefreshRequest accepts only loopback same-origin browser requests', () => {
  assert.equal(isSafeRefreshRequest(
    '127.0.0.1:4177',
    'http://127.0.0.1:4177',
    4177
  ), true);
  assert.equal(isSafeRefreshRequest('localhost:4177', 'http://localhost:4177', 4177), true);
  assert.equal(isSafeRefreshRequest('localhost:4177', null, 4177), false);
  assert.equal(isSafeRefreshRequest(
    '127.0.0.1:4177',
    'http://attacker.example',
    4177
  ), false);
  assert.equal(isSafeRefreshRequest('attacker.example:4177', null, 4177), false);
});

test('sanitizeResult drops raw page and source data from API and snapshot results', () => {
  const result = sanitizeResult({
    clients: [{
      name: 'Example Client',
      productionVersion: '2025.R3.0.6',
      sourceText: 'raw client row'
    }],
    diagnostics: {
      listRowCount: 1,
      pageTextSample: 'private page contents',
      sampleRows: ['private client row']
    },
    fetchedAt: '2026-12-10T00:00:00.000Z',
    message: null
  });

  assert.equal(result.clients[0].name, 'Example Client');
  assert.equal(Object.hasOwn(result.clients[0], 'sourceText'), false);
  assert.deepEqual(result.diagnostics, {
    listRowCount: 1,
    expectedRowCount: null,
    pageSize: null,
    detailsAttempted: null,
    detailsFailed: null,
    detailsSkipped: null,
    nextPageAvailable: null
  });
  assert.equal(JSON.stringify(result).includes('private'), false);
});
