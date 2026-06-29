export interface CalendarEvent {
  id: string;
  summary: string;
  start: string; // ISO date-time or date
  end: string;
  allDay: boolean;
}

export async function fetchCalendarEvents(accessToken: string, timeZone?: string): Promise<CalendarEvent[]> {
  try {
    const timeMin = new Date().toISOString();
    const timeMax = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const queryParams = new URLSearchParams({
      timeMin,
      timeMax,
      singleEvents: "true",
      orderBy: "startTime",
    });

    if (timeZone) {
      queryParams.append("timeZone", timeZone);
    }

    const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?${queryParams.toString()}`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Google Calendar API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const items = data.items || [];

    return items.map((item: {
      id?: string;
      summary?: string;
      start?: { dateTime?: string; date?: string };
      end?: { dateTime?: string; date?: string };
    }) => {
      const start = item.start?.dateTime || item.start?.date || "";
      const end = item.end?.dateTime || item.end?.date || "";
      const allDay = !item.start?.dateTime;

      return {
        id: item.id || "",
        summary: item.summary || "Untitled Event",
        start,
        end,
        allDay,
      };
    });
  } catch (error) {
    console.error("[Finisieve] Failed to fetch calendar events:", error);
    throw error;
  }
}
