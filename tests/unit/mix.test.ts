import { expect, test } from 'vitest';
import { split } from '@/components/Mix';

const alt = (t: string) => split(t).filter(w => w.alt).map(w => w.word);
test('stars choose the serif words and never reach the page', () => { expect(alt('Made for the way *you* *work*')).toEqual(['you', 'work']); expect(alt('One *two three* four')).toEqual(['two', 'three']); expect(alt('Keep what *helps.*')).toEqual(['helps.']); expect(split('A *b?*').map(w => w.word).join(' ')).toBe('A b?'); });
test('without stars the last word gets it, a single word does not', () => { expect(alt('Open roles')).toEqual(['roles']); expect(alt('Oasis')).toEqual([]); });
