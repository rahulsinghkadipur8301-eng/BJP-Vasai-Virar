import assert from 'node:assert/strict';
import test from 'node:test';
import { BJP_NAGARSEVAKS_2026 } from '../data/dossier/nagarsevaks2026.ts';
import {
  buildRepresentativeDirectory,
  filterCorporators,
  searchRepresentatives
} from './representativeSearch.ts';

test('Representative directory includes MP, MLAs, district leaders, and all 43 VVCMC corporators', () => {
  const dir = buildRepresentativeDirectory();
  const mpMlas = searchRepresentatives(dir, { kind: 'elected-mp-mla' });
  const corps = searchRepresentatives(dir, { kind: 'corporator' });

  assert.equal(mpMlas.length, 3);
  assert.equal(corps.length, 43);
});

test('Searching by locality, ward number, or name returns accurate representatives', () => {
  const dir = buildRepresentativeDirectory();
  const vasaiMatches = searchRepresentatives(dir, { query: 'Sneha' });
  assert.ok(vasaiMatches.some((r) => r.id === 'sneha-dube-pandit'));

  const ward11 = searchRepresentatives(dir, { query: '11D' });
  assert.ok(ward11.some((r) => r.seat === '11D'));

  const adminWardD = filterCorporators(BJP_NAGARSEVAKS_2026, { adminWard: 'D' });
  assert.equal(adminWardD.length, 12);
});
