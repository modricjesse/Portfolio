import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPageConfig,
  getProjectSlugFromPath,
  normalizeRoutePath,
  PORTFOLIO_PAGES,
  toProjectSlug,
} from './routerLogic';

test('PORTFOLIO_PAGES defines 7 streamlined core pages', () => {
  assert.equal(PORTFOLIO_PAGES.length, 7);
  const paths = new Set(PORTFOLIO_PAGES.map((p) => p.path));
  assert.equal(paths.size, 7);
});

test('normalizeRoutePath resolves core pages, dynamic /work/:slug pages, and legacy redirects', () => {
  assert.equal(normalizeRoutePath('/'), '/');
  assert.equal(normalizeRoutePath('/work'), '/work');
  assert.equal(normalizeRoutePath('/work/Hospital/'), '/work/hospital');
  assert.equal(normalizeRoutePath('/work/Solana-Rust-Bootcamp-EN-'), '/work/solana-rust-bootcamp-en');
  assert.equal(normalizeRoutePath('/skills?tab=stack'), '/skills');
  assert.equal(normalizeRoutePath('/experience'), '/experience');
  assert.equal(normalizeRoutePath('/ai-lab'), '/ai-lab');
  assert.equal(normalizeRoutePath('/web3'), '/web3');
  assert.equal(normalizeRoutePath('/contact'), '/contact');
  assert.equal(normalizeRoutePath('/collaborate'), '/contact');
  assert.equal(normalizeRoutePath('/web3-hub'), '/web3');
  assert.equal(normalizeRoutePath('/about'), '/experience');
  assert.equal(normalizeRoutePath('/non-existent-page'), '/');
});

test('getProjectSlugFromPath and toProjectSlug extract clean URL slugs', () => {
  assert.equal(toProjectSlug('Xelma-Backend'), 'xelma-backend');
  assert.equal(getProjectSlugFromPath('/work/stellarforge'), 'stellarforge');
  assert.equal(getProjectSlugFromPath('/work'), null);
  assert.equal(getPageConfig('/work/prism').navLabel, 'Work');
  assert.equal(getPageConfig('/contact').navLabel, 'Contact');
});
