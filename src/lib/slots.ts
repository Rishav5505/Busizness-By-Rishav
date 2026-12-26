/** Call times, kept in India time. Pure functions, so they are easy to test. */
export const CALLS = { firstHour: 10, lastHour: 18, minutes: 30, daysAhead: 14, noticeHours: 12, closedDays: [0] };
const IST = 5.5 * 36e5, DAY = 864e5;

export type Day = { date: string; slots: string[] };

/** Every free time in the next days, grouped by the date in India. Times are ISO strings in UTC. */
export function freeSlots(now: Date, taken: Iterable<string>, c = CALLS): Day[] {
  const busy = new Set(taken), today = Math.floor((now.getTime() + IST) / DAY) * DAY, from = now.getTime() + c.noticeHours * 36e5, out: Day[] = [];
  for (let d = 0; d <= c.daysAhead; d++) {
    const day = today + d * DAY; if (c.closedDays.includes(new Date(day).getUTCDay())) continue;
    const slots: string[] = [];
    for (let m = c.firstHour * 60; m + c.minutes <= c.lastHour * 60; m += c.minutes) { const t = day + m * 6e4 - IST, iso = new Date(t).toISOString(); if (t >= from && !busy.has(iso)) slots.push(iso); }
    if (slots.length) out.push({ date: new Date(day).toISOString().slice(0, 10), slots });
  }
  return out;
}
export const isOpenSlot = (iso: string, now: Date, c = CALLS) => freeSlots(now, [], c).some(d => d.slots.includes(iso));
