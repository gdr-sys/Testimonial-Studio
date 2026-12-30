import { describe, expect, it } from 'vitest';
import { decodeStateFromURL, defaultState, encodeStateToURL, type AppState } from '../src/types';

const state: AppState = {
  ...defaultState,
  testimonial: { clientName: 'Zoë & Co.', role: 'CEO', reviewText: 'Ottimo lavoro: 100% consigliato!\nGrazie.', rating: 4, imageUrl: 'https://example.com/a.png?x=1&y=2' },
  accentColor: '#12ab34',
  language: 'fr',
};
const roundTrip = (s: AppState) => decodeStateFromURL(new URLSearchParams(encodeStateToURL(s)), defaultState);

describe('share links', () => {
  it('restores the same card, special characters included', () => {
    const back = roundTrip(state);
    expect(back.testimonial).toEqual(state.testimonial);
    expect(back.accentColor).toBe('#12ab34');
    expect(back.language).toBe('fr');
  });

  it('leaves uploaded photos out of the link', () => {
    const url = encodeStateToURL({ ...state, testimonial: { ...state.testimonial, imageUrl: 'data:image/png;base64,AAAA' } });
    expect(url).not.toContain('base64');
  });

  it('falls back to the defaults for missing or unknown values', () => {
    const back = decodeStateFromURL(new URLSearchParams('template=nope&font=nope'), defaultState);
    expect(back).toEqual(defaultState);
  });
});
