import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar as CalendarIcon,
  Clock,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import {
  buildCalendarEventPayload,
  buildConfirmationCopy,
  formatEventTimeRange,
  hasBusyConflict,
  validateCalendarEventInput,
  type CalendarEventItem,
  type CalendarListItem,
  type FreeBusyPeriod,
  type PendingCalendarAction,
} from '../utils/calendarLogic';
import { GoogleSignInButton } from './GoogleSignInButton';

interface CalendarTabProps {
  calendarAccessToken: string | null;
  authBusy: boolean;
  onConnectCalendar: () => Promise<string | null>;
  onTokenExpired: () => void;
}

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function extractDateAndTime(isoOrDate?: string): { date: string; time: string } {
  if (!isoOrDate) {
    return { date: getTodayDateString(), time: '10:00' };
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)) {
    return { date: isoOrDate, time: '09:00' };
  }
  const dt = new Date(isoOrDate);
  if (Number.isNaN(dt.getTime())) {
    return { date: getTodayDateString(), time: '10:00' };
  }
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return { date: `${y}-${m}-${d}`, time: `${hh}:${mm}` };
}

export function CalendarTab({
  calendarAccessToken,
  authBusy,
  onConnectCalendar,
  onTokenExpired,
}: CalendarTabProps) {
  const [calendars, setCalendars] = useState<CalendarListItem[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('primary');
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [busyPeriods, setBusyPeriods] = useState<FreeBusyPeriod[]>([]);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Form state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [summary, setSummary] = useState('');
  const [eventDate, setEventDate] = useState(getTodayDateString());
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('10:30');
  const [location, setLocation] = useState('Google Meet');
  const [description, setDescription] = useState('');
  const [inviteHost, setInviteHost] = useState(true);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Explicit confirmation modal state (mandatory for all mutations)
  const [pendingAction, setPendingAction] = useState<PendingCalendarAction | null>(
    null,
  );
  const [mutating, setMutating] = useState(false);

  const selectedCalendarLabel = useMemo(() => {
    const match = calendars.find((c) => c.id === selectedCalendarId);
    return match?.summary || 'Primary Calendar';
  }, [calendars, selectedCalendarId]);

  const handleApiError = useCallback(
    async (res: Response, fallbackMsg: string) => {
      if (res.status === 401) {
        onTokenExpired();
        throw new Error(
          'Your Google Calendar session expired. Reconnect Google Calendar below to continue.',
        );
      }
      let details = fallbackMsg;
      try {
        const body = await res.json();
        if (body?.error?.message) {
          details = body.error.message;
        }
      } catch {
        // Ignore JSON parse fallback
      }
      throw new Error(details);
    },
    [onTokenExpired],
  );

  const loadCalendarData = useCallback(
    async (calendarIdToUse: string) => {
      if (!calendarAccessToken) return;
      setLoading(true);
      setErrorMessage(null);

      try {
        const headers = { Authorization: `Bearer ${calendarAccessToken}` };

        const calListRes = await fetch(
          `${CALENDAR_API_BASE}/users/me/calendarList?minAccessRole=reader`,
          { headers },
        );
        if (!calListRes.ok) {
          await handleApiError(calListRes, 'Could not load your Google Calendars.');
        }
        const calListJson = await calListRes.json();
        const items: CalendarListItem[] = calListJson.items ?? [];
        setCalendars(items);

        let effectiveCalId = calendarIdToUse;
        if (
          items.length > 0 &&
          effectiveCalId === 'primary' &&
          !items.some((c) => c.id === 'primary')
        ) {
          const primaryCal = items.find((c) => c.primary) || items[0];
          effectiveCalId = primaryCal.id;
          setSelectedCalendarId(effectiveCalId);
        }

        const nowIso = new Date().toISOString();
        const eventsUrl = new URL(
          `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(effectiveCalId)}/events`,
        );
        eventsUrl.searchParams.set('timeMin', nowIso);
        eventsUrl.searchParams.set('singleEvents', 'true');
        eventsUrl.searchParams.set('orderBy', 'startTime');
        eventsUrl.searchParams.set('maxResults', '12');

        const dayStart = new Date(`${eventDate}T00:00:00`);
        const dayEnd = new Date(`${eventDate}T23:59:59`);

        const [eventsRes, freeBusyRes] = await Promise.all([
          fetch(eventsUrl.toString(), { headers }),
          fetch(`${CALENDAR_API_BASE}/freeBusy`, {
            method: 'POST',
            headers: {
              ...headers,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              timeMin: dayStart.toISOString(),
              timeMax: dayEnd.toISOString(),
              items: [{ id: effectiveCalId }],
            }),
          }),
        ]);

        if (!eventsRes.ok) {
          await handleApiError(eventsRes, 'Could not load upcoming calendar events.');
        }
        const eventsJson = await eventsRes.json();
        setEvents(eventsJson.items ?? []);

        if (freeBusyRes.ok) {
          const fbJson = await freeBusyRes.json();
          const calBusy = fbJson?.calendars?.[effectiveCalId]?.busy ?? [];
          setBusyPeriods(calBusy);
        } else {
          setBusyPeriods([]);
        }
      } catch (err: unknown) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to reach Google Calendar API.',
        );
      } finally {
        setLoading(false);
      }
    },
    [calendarAccessToken, eventDate, handleApiError],
  );

  useEffect(() => {
    if (calendarAccessToken) {
      void loadCalendarData(selectedCalendarId);
    } else {
      setCalendars([]);
      setEvents([]);
      setBusyPeriods([]);
    }
  }, [calendarAccessToken, loadCalendarData, selectedCalendarId]);

  const slotConflict = useMemo(
    () => hasBusyConflict(busyPeriods, eventDate, startTime, endTime),
    [busyPeriods, eventDate, startTime, endTime],
  );

  const resetForm = () => {
    setEditingEventId(null);
    setSummary('');
    setStartTime('10:00');
    setEndTime('10:30');
    setLocation('Google Meet');
    setDescription('');
    setInviteHost(true);
    setFormErrors({});
  };

  const handleStartEdit = (event: CalendarEventItem) => {
    const startParts = extractDateAndTime(event.start?.dateTime || event.start?.date);
    const endParts = extractDateAndTime(event.end?.dateTime || event.end?.date);
    setEditingEventId(event.id);
    setSummary(event.summary || '');
    setEventDate(startParts.date);
    setStartTime(startParts.time);
    setEndTime(endParts.time);
    setLocation(event.location || '');
    setDescription(event.description || '');
    setInviteHost(
      Boolean(
        event.attendees?.some(
          (a) => a.email.toLowerCase() === PROFILE.email.toLowerCase(),
        ),
      ),
    );
    setFormErrors({});
    setStatusMessage(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setErrorMessage(null);

    const validation = validateCalendarEventInput({
      calendarId: selectedCalendarId,
      summary,
      date: eventDate,
      startTime,
      endTime,
      location,
      description,
      inviteHost,
      hostEmail: PROFILE.email,
    });

    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }
    setFormErrors({});

    const payload = buildCalendarEventPayload({
      calendarId: selectedCalendarId,
      summary,
      date: eventDate,
      startTime,
      endTime,
      location,
      description,
      inviteHost,
      hostEmail: PROFILE.email,
    });

    const formattedWindow = `${eventDate} · ${startTime} – ${endTime}`;
    const attendees = payload.attendees?.map((a) => a.email) ?? [];

    if (editingEventId) {
      setPendingAction({
        type: 'update',
        eventId: editingEventId,
        calendarId: selectedCalendarId,
        calendarLabel: selectedCalendarLabel,
        summary: payload.summary,
        timeWindowLabel: formattedWindow,
        attendees,
        payload,
      });
    } else {
      setPendingAction({
        type: 'create',
        calendarId: selectedCalendarId,
        calendarLabel: selectedCalendarLabel,
        summary: payload.summary,
        timeWindowLabel: formattedWindow,
        attendees,
        payload,
      });
    }
  };

  const handleRequestDelete = (event: CalendarEventItem) => {
    setStatusMessage(null);
    setErrorMessage(null);
    setPendingAction({
      type: 'delete',
      eventId: event.id,
      calendarId: selectedCalendarId,
      calendarLabel: selectedCalendarLabel,
      summary: event.summary || 'Untitled event',
      timeWindowLabel: formatEventTimeRange(event),
    });
  };

  const handleConfirmMutation = async () => {
    if (!pendingAction || !calendarAccessToken) return;
    setMutating(true);
    setErrorMessage(null);

    try {
      const headers = {
        Authorization: `Bearer ${calendarAccessToken}`,
        'Content-Type': 'application/json',
      };

      if (pendingAction.type === 'create') {
        const res = await fetch(
          `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(
            pendingAction.calendarId,
          )}/events`,
          {
            method: 'POST',
            headers,
            body: JSON.stringify(pendingAction.payload),
          },
        );
        if (!res.ok) {
          await handleApiError(res, 'Could not create calendar event.');
        }
        setStatusMessage(`Scheduled "${pendingAction.summary}" on Google Calendar.`);
        resetForm();
      } else if (pendingAction.type === 'update') {
        const res = await fetch(
          `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(
            pendingAction.calendarId,
          )}/events/${encodeURIComponent(pendingAction.eventId)}`,
          {
            method: 'PATCH',
            headers,
            body: JSON.stringify(pendingAction.payload),
          },
        );
        if (!res.ok) {
          await handleApiError(res, 'Could not update calendar event.');
        }
        setStatusMessage(`Updated "${pendingAction.summary}" on Google Calendar.`);
        resetForm();
      } else if (pendingAction.type === 'delete') {
        const res = await fetch(
          `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(
            pendingAction.calendarId,
          )}/events/${encodeURIComponent(pendingAction.eventId)}`,
          {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${calendarAccessToken}` },
          },
        );
        if (!res.ok) {
          await handleApiError(res, 'Could not delete calendar event.');
        }
        if (editingEventId === pendingAction.eventId) {
          resetForm();
        }
        setStatusMessage(`Removed "${pendingAction.summary}" from Google Calendar.`);
      }

      setPendingAction(null);
      await loadCalendarData(selectedCalendarId);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Calendar update failed.',
      );
      setPendingAction(null);
    } finally {
      setMutating(false);
    }
  };

  if (!calendarAccessToken) {
    return (
      <div className="mt-6 rounded-xl border border-[rgba(225,242,230,0.14)] bg-[#0b1010] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c9f36a]">
              <CalendarIcon className="h-4 w-4" aria-hidden="true" />
              Google Calendar Scheduling
            </p>
            <h4 className="mt-2 text-xl font-bold text-[#f3f5ef]">
              Connect Google Calendar to check availability &amp; manage sessions
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#a7b4ad]">
              Authorize calendar access in memory for this session to view upcoming events, inspect free/busy time slots, and schedule or reschedule sessions with explicit confirmation before any change is saved.
            </p>
            {errorMessage && (
              <p role="alert" className="mt-3 text-sm text-[#ff9b70]">
                {errorMessage}
              </p>
            )}
          </div>
          <GoogleSignInButton
            label={authBusy ? 'Connecting…' : 'Connect Google Calendar'}
            onClick={() => void onConnectCalendar()}
            disabled={authBusy}
          />
        </div>
      </div>
    );
  }

  const confirmationCopy = pendingAction
    ? buildConfirmationCopy(pendingAction)
    : null;

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="cal-select"
            className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]"
          >
            Active Calendar
          </label>
          <select
            id="cal-select"
            value={selectedCalendarId}
            onChange={(e) => setSelectedCalendarId(e.target.value)}
            className="rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#111a19] px-3 py-2 text-sm font-medium text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
          >
            {calendars.length === 0 ? (
              <option value="primary">Primary Calendar</option>
            ) : (
              calendars.map((cal) => (
                <option key={cal.id} value={cal.id}>
                  {cal.summary}
                  {cal.primary ? ' (Primary)' : ''}
                </option>
              ))
            )}
          </select>
        </div>

        <button
          type="button"
          onClick={() => void loadCalendarData(selectedCalendarId)}
          disabled={loading}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.18)] px-3.5 py-2 text-xs font-semibold text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] disabled:opacity-60 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {loading ? 'Refreshing…' : 'Refresh calendar'}
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-[#ff9b70]/40 bg-[#ff9b70]/10 px-4 py-3 text-sm text-[#ffd5c2]"
        >
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="rounded-lg border border-[#c9f36a]/40 bg-[#c9f36a]/10 px-4 py-3 text-sm text-[#e7f8bc]"
        >
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleFormSubmit}
          className="space-y-4 lg:col-span-6"
          noValidate
        >
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
              {editingEventId ? 'Reschedule or Edit Event' : 'Book Collaboration Session'}
            </h4>
            {editingEventId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-[#c9f36a] hover:underline cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div>
            <label
              htmlFor="cal-summary"
              className="block text-xs font-semibold text-[#d7e1db]"
            >
              Session Title
            </label>
            <input
              id="cal-summary"
              type="text"
              placeholder="e.g., Frontend sprint kickoff or NVIDIA DLI brief"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
            />
            {formErrors.summary && (
              <p className="mt-1 text-xs text-[#ff9b70]">{formErrors.summary}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="cal-date"
                className="block text-xs font-semibold text-[#d7e1db]"
              >
                Date
              </label>
              <input
                id="cal-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
              />
              {formErrors.date && (
                <p className="mt-1 text-xs text-[#ff9b70]">{formErrors.date}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="cal-start"
                className="block text-xs font-semibold text-[#d7e1db]"
              >
                Start Time
              </label>
              <input
                id="cal-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
              />
              {formErrors.startTime && (
                <p className="mt-1 text-xs text-[#ff9b70]">{formErrors.startTime}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="cal-end"
                className="block text-xs font-semibold text-[#d7e1db]"
              >
                End Time
              </label>
              <input
                id="cal-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
              />
              {formErrors.endTime && (
                <p className="mt-1 text-xs text-[#ff9b70]">{formErrors.endTime}</p>
              )}
            </div>
          </div>

          {slotConflict && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-[#ff9b70]/40 bg-[#ff9b70]/10 px-3.5 py-2.5 text-xs text-[#ffd5c2]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Your selected time overlaps an existing busy block on {eventDate}.
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="cal-location"
              className="block text-xs font-semibold text-[#d7e1db]"
            >
              Location or Meeting Link
            </label>
            <input
              id="cal-location"
              type="text"
              placeholder="e.g., Google Meet or Lagos"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cal-description"
              className="block text-xs font-semibold text-[#d7e1db]"
            >
              Agenda / Notes
            </label>
            <textarea
              id="cal-description"
              rows={3}
              placeholder="Share agenda topics, prototype links, or goals…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-[#d7e1db] cursor-pointer">
            <input
              type="checkbox"
              checked={inviteHost}
              onChange={(e) => setInviteHost(e.target.checked)}
              className="h-4 w-4 rounded border-[rgba(225,242,230,0.3)] bg-[#0b1010] accent-[#c9f36a]"
            />
            Invite Jesse Modric ({PROFILE.email}) as attendee
          </label>

          <button
            type="submit"
            disabled={loading || mutating}
            className="min-h-[44px] rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] transition-transform duration-150 hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
          >
            {editingEventId ? 'Review & update event' : 'Review & schedule session'}
          </button>
        </form>

        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010] p-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
                Free / Busy on {eventDate}
              </h4>
              <Clock className="h-4 w-4 text-[#8ee0c1]" aria-hidden="true" />
            </div>
            {busyPeriods.length === 0 ? (
              <p className="mt-2 text-xs text-[#a7b4ad]">
                No busy blocks reported on {selectedCalendarLabel} for {eventDate}.
              </p>
            ) : (
              <ul className="mt-2.5 space-y-1.5 text-xs text-[#d7e1db]">
                {busyPeriods.map((period, idx) => {
                  const s = new Date(period.start).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  });
                  const e = new Date(period.end).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  });
                  return (
                    <li
                      key={`${period.start}-${idx}`}
                      className="flex items-center justify-between border-b border-[rgba(225,242,230,0.08)] pb-1 last:border-b-0 last:pb-0"
                    >
                      <span className="text-[#ff9b70] font-semibold">Busy</span>
                      <span>
                        {s} – {e}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
              Upcoming Events ({events.length})
            </h4>
            {loading && events.length === 0 ? (
              <p className="mt-3 text-sm text-[#a7b4ad]">
                Loading upcoming calendar events…
              </p>
            ) : events.length === 0 ? (
              <p className="mt-3 text-sm text-[#a7b4ad]">
                No upcoming events on {selectedCalendarLabel}. Use the form to schedule one.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[rgba(225,242,230,0.12)] border-y border-[rgba(225,242,230,0.12)]">
                {events.map((evt) => (
                  <div key={evt.id} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#f3f5ef]">
                          {evt.summary || 'Untitled event'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#c9f36a]">
                          {formatEventTimeRange(evt)}
                        </p>
                        {evt.location && (
                          <p className="mt-1 text-xs text-[#9fb0a7]">
                            Location: {evt.location}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {evt.htmlLink && (
                          <a
                            href={evt.htmlLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open '${evt.summary || 'event'}' in Google Calendar`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.15)] text-[#a7b4ad] hover:border-[#8ee0c1] hover:text-[#8ee0c1]"
                          >
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleStartEdit(evt)}
                          aria-label={`Edit event '${evt.summary || 'event'}'`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.15)] text-[#a7b4ad] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestDelete(evt)}
                          aria-label={`Delete event '${evt.summary || 'event'}'`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.15)] text-[#a7b4ad] hover:border-[#ff9b70] hover:text-[#ff9b70] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    {evt.description && (
                      <p className="mt-2 line-clamp-2 text-xs text-[#b5c2bb]">
                        {evt.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {pendingAction && confirmationCopy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1010]/80 p-4 backdrop-blur-xs"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-confirm-title"
            className="w-full max-w-md rounded-2xl border border-[rgba(225,242,230,0.2)] bg-[#111a19] p-6 shadow-2xl"
          >
            <h4
              id="calendar-confirm-title"
              className="text-lg font-bold text-[#f3f5ef]"
            >
              {confirmationCopy.title}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#b5c2bb]">
              {confirmationCopy.description}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                disabled={mutating}
                className="min-h-[42px] rounded-lg border border-[rgba(225,242,230,0.2)] px-4 py-2 text-sm font-semibold text-[#f3f5ef] hover:border-[#f3f5ef] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmMutation()}
                disabled={mutating}
                className={`min-h-[42px] rounded-lg px-4 py-2 text-sm font-bold cursor-pointer disabled:opacity-60 ${
                  confirmationCopy.tone === 'danger'
                    ? 'bg-[#ff9b70] text-[#0b1010]'
                    : 'bg-[#c9f36a] text-[#0b1010]'
                }`}
              >
                {mutating ? 'Applying…' : confirmationCopy.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
