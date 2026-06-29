import type { PlanBlock } from "@/types/plan";
import type { CalendarEvent } from "@/lib/google/calendar";

export interface ConflictAlert {
  task: string;
  eventSummary: string;
  timeBlock: string;
}

/**
 * Detects scheduling overlaps between plan blocks (e.g. "09:00–10:30")
 * and Google Calendar events that occur on the same day.
 */
export function detectConflicts(
  planBlocks: PlanBlock[],
  calendarEvents: CalendarEvent[]
): ConflictAlert[] {
  if (!planBlocks || !calendarEvents) return [];

  const conflicts: ConflictAlert[] = [];
  const today = new Date();
  
  // Define timezone-agnostic start/end boundary for today's comparison
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);

  // Filter calendar events for those overlapping today, excluding all-day events
  const todayEvents = calendarEvents.filter((event) => {
    if (event.allDay) return false;
    const eventStart = new Date(event.start);
    const eventEnd = new Date(event.end);
    return eventStart < endOfToday && eventEnd > startOfToday;
  });

  for (const block of planBlocks) {
    // Parse range pattern like "09:00–10:30" or "9:00-10:30" (supports dash, en-dash, em-dash)
    const rangeMatch = block.timeBlock.match(/(\d{1,2}):(\d{2})\s*[\u2013\u2014-]\s*(\d{1,2}):(\d{2})/);
    if (!rangeMatch) continue;

    const [, startH, startM, endH, endM] = rangeMatch;
    if (!startH || !startM || !endH || !endM) continue;

    const blockStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), parseInt(startH, 10), parseInt(startM, 10), 0, 0);
    const blockEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate(), parseInt(endH, 10), parseInt(endM, 10), 0, 0);

    for (const event of todayEvents) {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);

      // Check overlap condition: startA < endB && startB < endA
      if (blockStart < eventEnd && eventStart < blockEnd) {
        conflicts.push({
          task: block.task,
          eventSummary: event.summary,
          timeBlock: block.timeBlock,
        });
      }
    }
  }

  return conflicts;
}
