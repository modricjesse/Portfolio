export interface CalendarListItem {
  id: string;
  summary: string;
  primary?: boolean;
  accessRole?: string;
  timeZone?: string;
  backgroundColor?: string;
}

export interface CalendarEventItem {
  id: string;
  summary?: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  status?: string;
  start?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  attendees?: Array<{
    email: string;
    displayName?: string;
    responseStatus?: string;
  }>;
}

export interface FreeBusyPeriod {
  start: string;
  end: string;
}

export interface CalendarEventFormInput {
  calendarId: string;
  summary: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  location: string;
  description: string;
  inviteHost: boolean;
  hostEmail?: string;
  timeZone?: string;
}

export interface CalendarValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export type PendingCalendarAction =
  | {
      type: 'create';
      calendarId: string;
      calendarLabel: string;
      summary: string;
      timeWindowLabel: string;
      attendees: string[];
      payload: Record<string, unknown>;
    }
  | {
      type: 'update';
      eventId: string;
      calendarId: string;
      calendarLabel: string;
      summary: string;
      timeWindowLabel: string;
      attendees: string[];
      payload: Record<string, unknown>;
    }
  | {
      type: 'delete';
      eventId: string;
      calendarId: string;
      calendarLabel: string;
      summary: string;
      timeWindowLabel: string;
    };

export function validateCalendarEventInput(
  input: CalendarEventFormInput,
): CalendarValidationResult {
  const errors: Record<string, string> = {};

  if (!input.calendarId.trim()) {
    errors.calendarId = 'Select a target calendar.';
  }
  if (!input.summary.trim() || input.summary.trim().length < 2) {
    errors.summary = 'Enter an event title (at least 2 characters).';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Choose a valid date.';
  }
  if (!/^\d{2}:\d{2}$/.test(input.startTime)) {
    errors.startTime = 'Choose a valid start time.';
  }
  if (!/^\d{2}:\d{2}$/.test(input.endTime)) {
    errors.endTime = 'Choose a valid end time.';
  }

  if (
    /^\d{4}-\d{2}-\d{2}$/.test(input.date) &&
    /^\d{2}:\d{2}$/.test(input.startTime) &&
    /^\d{2}:\d{2}$/.test(input.endTime)
  ) {
    const startMs = new Date(`${input.date}T${input.startTime}:00`).getTime();
    const endMs = new Date(`${input.date}T${input.endTime}:00`).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
      errors.date = 'Date or time could not be parsed.';
    } else if (endMs <= startMs) {
      errors.endTime = 'End time must be after the start time.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildCalendarEventPayload(input: CalendarEventFormInput): {
  summary: string;
  location?: string;
  description?: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  attendees?: Array<{ email: string }>;
} {
  const timeZone =
    input.timeZone?.trim() ||
    (typeof Intl !== 'undefined'
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : 'UTC') ||
    'UTC';

  const startLocal = new Date(`${input.date}T${input.startTime}:00`);
  const endLocal = new Date(`${input.date}T${input.endTime}:00`);

  const attendees =
    input.inviteHost && input.hostEmail?.trim()
      ? [{ email: input.hostEmail.trim() }]
      : undefined;

  return {
    summary: input.summary.trim(),
    ...(input.location.trim() ? { location: input.location.trim() } : {}),
    ...(input.description.trim() ? { description: input.description.trim() } : {}),
    start: {
      dateTime: startLocal.toISOString(),
      timeZone,
    },
    end: {
      dateTime: endLocal.toISOString(),
      timeZone,
    },
    ...(attendees ? { attendees } : {}),
  };
}

export function formatEventTimeRange(event: CalendarEventItem): string {
  const startRaw = event.start?.dateTime || event.start?.date;
  const endRaw = event.end?.dateTime || event.end?.date;
  if (!startRaw) return 'Time not specified';

  if (event.start?.date && !event.start?.dateTime) {
    return `${event.start.date} (All day)`;
  }

  const startDate = new Date(startRaw);
  const endDate = endRaw ? new Date(endRaw) : null;
  if (Number.isNaN(startDate.getTime())) return startRaw;

  const datePart = startDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const startTimePart = startDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (!endDate || Number.isNaN(endDate.getTime())) {
    return `${datePart} · ${startTimePart}`;
  }

  const endTimePart = endDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart} · ${startTimePart} – ${endTimePart}`;
}

export function hasBusyConflict(
  busyPeriods: FreeBusyPeriod[],
  date: string,
  startTime: string,
  endTime: string,
): boolean {
  if (!date || !startTime || !endTime) return false;
  const slotStart = new Date(`${date}T${startTime}:00`).getTime();
  const slotEnd = new Date(`${date}T${endTime}:00`).getTime();
  if (Number.isNaN(slotStart) || Number.isNaN(slotEnd) || slotEnd <= slotStart) {
    return false;
  }

  return busyPeriods.some((period) => {
    const busyStart = new Date(period.start).getTime();
    const busyEnd = new Date(period.end).getTime();
    if (Number.isNaN(busyStart) || Number.isNaN(busyEnd)) return false;
    return slotStart < busyEnd && slotEnd > busyStart;
  });
}

export function buildConfirmationCopy(action: PendingCalendarAction): {
  title: string;
  description: string;
  confirmLabel: string;
  tone: 'accent' | 'danger';
} {
  if (action.type === 'delete') {
    return {
      title: 'Delete Google Calendar event?',
      description: `This will permanently delete "${action.summary}" (${action.timeWindowLabel}) from calendar "${action.calendarLabel}".`,
      confirmLabel: 'Confirm delete',
      tone: 'danger',
    };
  }
  if (action.type === 'update') {
    return {
      title: 'Update Google Calendar event?',
      description: `Save changes to "${action.summary}" (${action.timeWindowLabel}) on calendar "${action.calendarLabel}"?`,
      confirmLabel: 'Confirm update',
      tone: 'accent',
    };
  }
  return {
    title: 'Create Google Calendar event?',
    description:
      action.attendees.length > 0
        ? `Create "${action.summary}" (${action.timeWindowLabel}) on "${action.calendarLabel}" and send a calendar invite to ${action.attendees.join(', ')}?`
        : `Create "${action.summary}" (${action.timeWindowLabel}) on "${action.calendarLabel}"?`,
    confirmLabel: 'Confirm create',
    tone: 'accent',
  };
}
