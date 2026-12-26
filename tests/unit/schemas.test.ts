import { describe, expect, it } from 'vitest';
import { careerSchema, looksLikeBot, projectSchema, subscribeSchema } from '@/lib/schemas';
import { ldJson, slugify, waLink } from '@/lib/util';

const good = { name: 'Asha', email: ' Asha@Example.com ', phone: '+91 98765-43210', need: 'Mobile apps', message: 'We need an app for our field team.' };
describe('forms', () => {
  it('cleans what people type', () => { const d = projectSchema.parse(good); expect(d.email).toBe('asha@example.com'); expect(d.phone).toBe('+919876543210'); });
  it('allows an empty phone number', () => expect(projectSchema.safeParse({ ...good, phone: '' }).success).toBe(true));
  it.each([['name', 'A'], ['email', 'asha@'], ['phone', '12'], ['need', ''], ['message', 'short']])('rejects a bad %s', (k, v) => expect(projectSchema.safeParse({ ...good, [k]: v }).success).toBe(false));
  it('rejects script links', () => expect(careerSchema.safeParse({ ...good, link: 'javascript:alert(1)' }).success).toBe(false));
  it('checks newsletter addresses', () => expect(subscribeSchema.safeParse({ email: 'no' }).success).toBe(false));
  it('spots bots', () => { expect(looksLikeBot({ website: 'x' })).toBe(true); expect(looksLikeBot({ opened: '1000' }, 1200)).toBe(true); expect(looksLikeBot({ opened: '1000' }, 9000)).toBe(false); expect(looksLikeBot({ opened: '' })).toBe(false); });
});
describe('helpers', () => {
  it('makes addresses', () => expect(slugify('Crème & Co. 24/7')).toBe('creme-co-24-7'));
  it('makes WhatsApp links', () => expect(waLink('98765 43210', 'Hi there')).toBe('https://wa.me/919876543210?text=Hi%20there'));
  it('keeps structured data inside its script tag', () => expect(ldJson({ a: '</script>' })).not.toContain('</script>'));
});
