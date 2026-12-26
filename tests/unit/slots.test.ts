import { describe, expect, it } from 'vitest';
import { CALLS, freeSlots, isOpenSlot } from '@/lib/slots';

const now = new Date('2026-12-27T04:30:00Z'); // Sunday 10:00 in India
describe('call times', () => {
  const days = freeSlots(now, []);
  it('skips Sundays', () => expect(days.every(d => new Date(`${d.date}T00:00:00Z`).getUTCDay() !== 0)).toBe(true));
  it('starts at 10:00 and ends at 18:00 in India', () => { expect(days[0].date).toBe('2026-12-28'); expect(days[0].slots[0]).toBe('2026-12-28T04:30:00.000Z'); expect(days[0].slots.at(-1)).toBe('2026-12-28T12:00:00.000Z'); expect(days[0].slots).toHaveLength(16); });
  it('leaves out taken times', () => expect(freeSlots(now, ['2026-12-28T04:30:00.000Z'])[0].slots[0]).toBe('2026-12-28T05:00:00.000Z'));
  it('keeps the notice period', () => { const at = new Date('2026-12-28T00:00:00Z'), first = freeSlots(at, [])[0]; expect(new Date(first.slots[0]).getTime() - at.getTime()).toBeGreaterThanOrEqual(CALLS.noticeHours * 36e5); });
  it('gives the right date late in the evening in India', () => expect(freeSlots(new Date('2026-12-28T19:00:00Z'), [])[0].date).toBe('2026-12-29'));
  it('accepts only offered times', () => { expect(isOpenSlot('2026-12-28T04:30:00.000Z', now)).toBe(true); expect(isOpenSlot('2026-12-28T04:45:00.000Z', now)).toBe(false); expect(isOpenSlot('2027-12-28T04:30:00.000Z', now)).toBe(false); expect(isOpenSlot('2026-12-20T04:30:00.000Z', now)).toBe(false); });
});
