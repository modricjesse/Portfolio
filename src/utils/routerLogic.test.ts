import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPageConfig,
  normalizeRoutePath,
  PORTFOLIO_PAGES,
} from './routerLogic';

test('PORTFOLIO_PAGES defines exactly 7 distinct pages', () => {
  assert.equal(PORTFOLIO_PAGES.length, 7);
  const paths = new Set(PORTFOLIO_PAGES.map((p) => p.path));
  assert.equal(paths.size, 7);
});

test('normalizeRoutePath resolves valid routes, trailing slashes, and unknown fallbacks', () => {
  assert.equal(normalizeRoutePath('/'), '/');
  assert.equal(normalizeRoutePath('/work'), '/work');
  assert.equal(normalizeRoutePath('/About/'), '/about');
  assert.equal(normalizeRoutePath('/expertise?lens=ai#top'), '/expertise');
  assert.equal(normalizeRoutePath('/toolkit'), '/toolkit');
  assert.equal(normalizeRoutePath('/journey'), '/journey');
  assert.equal(normalizeRoutePath('/collaborate'), '/collaborate');
  assert.equal(normalizeRoutePath('/non-existent-page'), '/');
});

test('getPageConfig returns matching metadata for each route', () => {
  assert.equal(getPageConfig('/work').navLabel, 'Work');
  assert.equal(getPageConfig('/collaborate').navLabel, 'Collaborate');
  assert.match(getPageConfig('/journey').pageTitle, /Journey/);
});
