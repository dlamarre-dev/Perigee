import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findInternalWording } from '../pipeline/visitorText';
import { buildApiDocuments } from '../src/engine/apiDocs';

const files = readdirSync('catalog', { recursive: true, encoding: 'utf8' }).filter((f) =>
  f.endsWith('.json'),
);

describe('catalogue texts shown to visitors', () => {
  it.each(files)('%s carries no working note', (file) => {
    expect(findInternalWording(JSON.parse(readFileSync(`catalog/${file}`, 'utf8')))).toEqual([]);
  });

  it('recognises the notes that once slipped through, in both languages', () => {
    const leaks: [string, string][] = [
      ['Re-verify before each release.', 'À revérifier avant chaque version.'],
      ['No status change found as of 2026-12-05.', 'Aucun changement de statut constaté au 2026-12-05.'],
      ['Hidden per CLAUDE.md §5.2.', 'Masqué selon CLAUDE.md §5.2.'],
      ['That page could not be opened (HTTP 403).', 'Cette page n’a pas pu être ouverte (HTTP 403).'],
      ['Not reachable from this environment.', 'Inaccessible depuis cet environnement.'],
      ['Not stated in any source read so far.', 'Non précisé dans les sources consultées.'],
      ['Show only as a historical marker.', 'À afficher seulement comme repère historique.'],
      ['Will be refreshed from the feed.', 'Mise à jour depuis le flux.'],
    ];
    for (const [en, fr] of leaks) {
      const found = findInternalWording({ missions: [{ id: 'x', notes: { en, fr } }] });
      expect(found.map((f) => f.path)).toEqual(
        expect.arrayContaining(['missions/x/notes/en', 'missions/x/notes/fr']),
      );
    }
  });

  it('leaves ordinary sentences alone', () => {
    const texts = {
      en: 'Built to study this environment; 404 km up. No moon has been seen around it so far.',
      fr: 'Étudie cet environnement et aide à vérifier les modèles ; à 404 km. Aucune lune connue.',
    };
    expect(findInternalWording({ notes: texts })).toEqual([]);
  });

  it('never publishes internalNote', () => {
    const docs = buildApiDocuments(
      'https://perigee.info/',
      { version: '0.0.0', commit: 'test', date: '2026-12-24' },
      '',
    );
    expect(docs['api/catalog.json']).toContain('"mio"');
    expect(JSON.stringify(docs)).not.toContain('internalNote');
  });
});
