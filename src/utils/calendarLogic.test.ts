import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCalendarEventPayload,
  buildConfirmationCopy,
  hasBusyConflict,
  validateCalendarEventInput,
} from './calendarLogic';

test('validateCalendarEventInput requires valid title and end time after start time', () => {
  const invalid = validateCalendarEventInput({
    calendarId: 'primary',
    summary: 'A',
    date: '2026-12-01',
    startTime: '14:00',
    endTime: '13:30',
    location: '',
    description: '',
    inviteHost: false,
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.summary);
  assert.ok(invalid.errors.endTime);

  const valid = validateCalendarEventInput({
    calendarId: 'primary',
    summary: 'Frontend architecture sync',
    date: '2026-12-01',
    startTime: '14:00',
    endTime: '14:45',
    location: 'Google Meet',
    description: 'Review sprint milestones',
    inviteHost: true,
    hostEmail: 'modricjesse@gmail.com',
  });

  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildCalendarEventPayload includes attendee when inviteHost is true', () => {
  const payload = buildCalendarEventPayload({
    calendarId: 'primary',
    summary: 'AI Workshop Planning',
    date: '2026-12-02',
    startTime: '10:00',
    endTime: '11:00',
    location: 'Online',
    description: 'Outline RAG modules',
    inviteHost: true,
    hostEmail: 'modricjesse@gmail.com',
    timeZone: 'Africa/Lagos',
  });

  assert.equal(payload.summary, 'AI Workshop Planning');
  assert.equal(payload.start.timeZone, 'Africa/Lagos');
  assert.deepEqual(payload.attendees, [{ email: 'modricjesse@gmail.com' }]);
});

test('hasBusyConflict detects overlapping intervals accurately', () => {
  const d = '2026-12-03';
  const busy = [
    {
      start: new Date(`${d}T11:00:00`).toISOString(),
      end: new Date(`${d}T12:00:00`).toISOString(),
    },
  ];

  assert.equal(hasBusyConflict(busy, d, '11:30', '12:30'), true);
  assert.equal(hasBusyConflict(busy, d, '10:00', '11:00'), false);
  assert.equal(hasBusyConflict(busy, d, '12:00', '13:00'), false);
});

test('buildConfirmationCopy formats explicit confirmation messages for mutations', () => {
  const copy = buildConfirmationCopy({
    type: 'delete',
    eventId: 'evt-1',
    calendarId: 'primary',
    calendarLabel: 'Primary Calendar',
    summary: 'Design Review',
    timeWindowLabel: 'Thu, Dec 3 · 2:00 PM – 2:30 PM',
  });

  assert.equal(copy.tone, 'danger');
  assert.match(copy.description, /Design Review/);
  assert.match(copy.description, /Primary Calendar/);
});
