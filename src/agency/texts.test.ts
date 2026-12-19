import { describe, expect, it } from 'vitest';
import { AGENCY_TEXTS, agencyCtaHref } from './texts';

describe('agencyCtaHref', () => {
  it('is the agency email with only the subject (AGENCIA-TEXTOS.md §2)', () => {
    expect(agencyCtaHref()).toBe(
      'mailto:andeancode.estudio@gmail.com?subject=Un%20sitio%20como%20la%20demo%20de%20taller%20de%20muebles%20de%20AndeanCode',
    );
  });

  it('has no body', () => {
    expect(agencyCtaHref()).not.toContain('body=');
  });
});

describe('AGENCY_TEXTS', () => {
  it('speaks "usted", never "tú" (the agency voice)', () => {
    const all = JSON.stringify(AGENCY_TEXTS);
    expect(all).not.toMatch(/\b(tu|tus|te|quieres|puedes)\b/i);
    expect(all).not.toContain('!');
  });
});
