import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPageConfig,
  normalizeRoutePath,
  PORTFOLIO_PAGES,
} from './routerLogic';

test('PORTFOLIO_PAGES defines all 11 distinct pages including /credentials', () => {
  assert.equal(PORTFOLIO_PAGES.length, 11);
  const paths = new Set(PORTFOLIO_PAGES.map((p) => p.path));
  assert.equal(paths.size, 11);
});

test('normalizeRoutePath resolves all routes, trailing slashes, and unknown fallbacks', () => {
  assert.equal(normalizeRoutePath('/'), '/');
  assert.equal(normalizeRoutePath('/work'), '/work');
  assert.equal(normalizeRoutePath('/About/'), '/about');
  assert.equal(normalizeRoutePath('/expertise?lens=ai#top'), '/expertise');
  assert.equal(normalizeRoutePath('/toolkit'), '/toolkit');
  assert.equal(normalizeRoutePath('/journey'), '/journey');
  assert.equal(normalizeRoutePath('/ai-lab'), '/ai-lab');
  assert.equal(normalizeRoutePath('/web3-hub/'), '/web3-hub');
  assert.equal(normalizeRoutePath('/credentials/'), '/credentials');
  assert.equal(normalizeRoutePath('/playground'), '/playground');
  assert.equal(normalizeRoutePath('/collaborate'), '/collaborate');
  assert.equal(normalizeRoutePath('/non-existent-page'), '/');
});

test('getPageConfig returns matching metadata for each route', () => {
  assert.equal(getPageConfig('/ai-lab').navLabel, 'AI Lab');
  assert.equal(getPageConfig('/web3-hub').navLabel, 'Web3 Hub');
  assert.equal(getPageConfig('/credentials').navLabel, 'Credentials');
  assert.equal(getPageConfig('/playground').navLabel, 'Playground');
  assert.equal(getPageConfig('/collaborate').navLabel, 'Collaborate');
});
