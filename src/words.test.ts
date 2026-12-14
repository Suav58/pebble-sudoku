import { describe, expect, it } from 'vitest';
import enriched from './narrative/enriched.json';
import { type Lang, LANGS, colourNames, filled, hasSlot } from './words';

const langs = LANGS.map(l => l.code);

describe('colours said inside a sentence', () => {
  it('fills one pebble and several, in each language', () => {
    expect(filled('Where can {pebble} go?', 'yellow', 'en')).toBe('Where can the yellow pebble go?');
    expect(filled('{Pebble}s in the rows', 'yellow', 'en')).toBe('The yellow pebbles in the rows');
    expect(filled('{Pebbles} w kolumnach', 'yellow', 'pl')).toBe('Żółte kamyki w kolumnach');
    expect(filled('Только {pebble} подходит.', 'sky blue', 'ru')).toBe('Только голубой камешек подходит.');
    expect(filled('{Pebble} manquait.', 'grey', 'fr')).toBe('Le caillou gris manquait.');
    expect(filled('¿{Pebble}? ¡Sí!', 'red', 'es')).toBe('¿La piedrecita roja? ¡Sí!');
    expect(filled('{Pebble}？对啦！', 'sky blue', 'zh')).toBe('天蓝色的小石头？对啦！');
  });

  it('has a phrase for every colour of both pebble sets, in every language', () => {
    for (const lang of langs) for (const c of colourNames('both')) {
      for (const slot of ['{pebble}', '{pebbles}']) {
        const t = filled(slot, c, lang);
        expect(t).not.toContain('{');
        if (lang !== 'en') expect(`${lang} ${c}: ${t}`).not.toContain('pebble');
      }
    }
  });

  it('names every colour of both pebble sets alone, for a list, in every language', () => {
    expect(filled('and {colour}.', 'sky blue', 'en')).toBe('and sky blue.');
    expect(filled('et {colour}.', 'orange', 'fr')).toBe("et l'orange.");
    expect(filled('和{colour}。', 'black', 'zh')).toBe('和黑色。');
    for (const lang of langs) for (const c of colourNames('both')) {
      const t = filled('{colour}', c, lang);
      if (lang !== 'en') expect(`${lang} ${c}: ${t}`).not.toBe(`${lang} ${c}: ${c}`);
    }
  });

  it('says "this pebble" or "these pebbles" without a colour', () => {
    expect(filled('{Pebble}s in the bed', null, 'en')).toBe('These pebbles in the bed');
    expect(filled('{Pebbles} w grządce', null, 'pl')).toBe('Te kamyki w grządce');
  });

  it('keeps a slot in every language where the English rich sentence has one', () => {
    const en = enriched.en as Record<string, string>;
    for (const lang of langs.filter(l => l !== 'en') as Lang[]) {
      const own = (enriched as Record<string, Record<string, string>>)[lang] ?? {};
      for (const [id, t] of Object.entries(own)) if (en[id]) expect([id, hasSlot(t)]).toEqual([id, hasSlot(en[id])]);
    }
  });
});
