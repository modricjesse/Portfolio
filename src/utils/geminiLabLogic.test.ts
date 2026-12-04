import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractSearchCitations,
  formatGeminiApiError,
  normalizeAudioMimeType,
  validateAudioTranscribeRequest,
  validateChatRequest,
  validateSearchRequest,
  validateVideoRequest,
} from './geminiLabLogic';

test('validateChatRequest accepts valid model, role prompt, and history', () => {
  const result = validateChatRequest({
    model: 'gemini-4-carbon',
    message: 'Analyze distributed locking trade-offs.',
    systemInstruction: 'You are an architect.',
    history: [
      { role: 'user', text: 'Hi' },
      { role: 'model', text: 'Hello!' },
    ],
    useSearchGrounding: false,
  });

  assert.equal(result.valid, true);
  if (result.valid) {
    assert.equal(result.data.model, 'gemini-4-carbon');
    assert.equal(result.data.history.length, 2);
  }
});

test('validateChatRequest routes search-grounded chats to gemini-4-hydrogen and rejects unknown models', () => {
  const grounded = validateChatRequest({
    model: 'gemini-3.1-flash-lite',
    message: 'Latest TypeScript release?',
    useSearchGrounding: true,
  });
  assert.equal(grounded.valid, true);
  if (grounded.valid) {
    assert.equal(grounded.data.model, 'gemini-4-hydrogen');
  }

  const invalidModel = validateChatRequest({
    model: 'gemini-1.5-pro',
    message: 'Hello',
  });
  assert.equal(invalidModel.valid, false);
});

test('validateSearchRequest rejects empty queries', () => {
  assert.equal(validateSearchRequest({ query: '   ' }).valid, false);
  const ok = validateSearchRequest({ query: 'What is the latest Ethereum upgrade?' });
  assert.equal(ok.valid, true);
});

test('validateVideoRequest strictly enforces 16:9 and 9:16 aspect ratios', () => {
  const landscape = validateVideoRequest({
    prompt: 'A neon-lit robotics lab at dusk',
    aspectRatio: '16:9',
    duration: '5s',
  });
  assert.equal(landscape.valid, true);

  const portrait = validateVideoRequest({
    prompt: 'Ocean waves crashing on volcanic basalt',
    aspectRatio: '9:16',
    duration: '10s',
  });
  assert.equal(portrait.valid, true);

  const invalidRatio = validateVideoRequest({
    prompt: 'Ocean waves',
    aspectRatio: '4:3',
  });
  assert.equal(invalidRatio.valid, false);
});

test('validateAudioTranscribeRequest normalizes codec-qualified MIME types and blocks unsafe payloads', () => {
  assert.equal(normalizeAudioMimeType('audio/webm;codecs=opus'), 'audio/webm');

  const valid = validateAudioTranscribeRequest({
    mimeType: 'audio/webm;codecs=opus',
    audioBase64: 'data:audio/webm;base64,UklGRg==',
  });
  assert.equal(valid.valid, true);
  if (valid.valid) {
    assert.equal(valid.data.mimeType, 'audio/webm');
    assert.equal(valid.data.base64Data, 'UklGRg==');
  }

  const badMime = validateAudioTranscribeRequest({
    mimeType: 'text/plain',
    audioBase64: 'UklGRg==',
  });
  assert.equal(badMime.valid, false);
});

test('extractSearchCitations deduplicates URLs and blocks javascript: schemes', () => {
  const parsed = extractSearchCitations({
    webSearchQueries: ['react 19 release notes'],
    groundingChunks: [
      { web: { uri: 'https://react.dev/blog', title: 'React Blog' } },
      { web: { uri: 'https://react.dev/blog', title: 'Duplicate' } },
      { web: { uri: 'javascript:alert(1)', title: 'Bad Link' } },
    ],
  });

  assert.deepEqual(parsed.searchQueries, ['react 19 release notes']);
  assert.equal(parsed.citations.length, 1);
  assert.equal(parsed.citations[0].domain, 'react.dev');
});

test('formatGeminiApiError maps 429 quota errors cleanly', () => {
  const formatted = formatGeminiApiError({ status: 429, message: 'RESOURCE_EXHAUSTED' });
  assert.equal(formatted.status, 429);
  assert.match(formatted.message, /Settings > Secrets/);
});
