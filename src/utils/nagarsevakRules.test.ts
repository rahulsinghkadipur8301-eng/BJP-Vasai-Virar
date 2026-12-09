import test from 'node:test';
import assert from 'node:assert/strict';
import { ADMIN_WARD_DISTRIBUTION, BVA_NAGARSEVAKS_2026 } from '../data/dossier/nagarsevaks2026';
import {
  computeNagarsevakScrollMetrics,
  countFullSweepWards,
  filterNagarsevaks,
  formatLocalizedSeatLabel,
  getDistinctAdminWards,
  getDistinctNagarsevakWards,
  getLocalizedNagarsevakName
} from './nagarsevakRules';

test('BJP_NAGARSEVAKS_2026 contains exact 43 sequential unique seat records with trilingual names and Admin Wards A-I', () => {
  assert.equal(BVA_NAGARSEVAKS_2026.length, 43);
  assert.equal(BVA_NAGARSEVAKS_2026[0].srNo, 1);
  assert.equal(BVA_NAGARSEVAKS_2026[0].seat, '2A');
  assert.equal(BVA_NAGARSEVAKS_2026[0].name, 'Rina Umakant Wagh');
  assert.equal(BVA_NAGARSEVAKS_2026[42].srNo, 43);
  assert.equal(BVA_NAGARSEVAKS_2026[42].seat, '23D');

  const seatSet = new Set(BVA_NAGARSEVAKS_2026.map((r) => r.seat));
  assert.equal(seatSet.size, 43);

  for (let i = 0; i < BVA_NAGARSEVAKS_2026.length; i++) {
    const rec = BVA_NAGARSEVAKS_2026[i];
    assert.equal(rec.srNo, i + 1);
    assert.equal(rec.party, 'BJP');
    assert.ok(rec.localizedName.en.trim().length > 2);
    assert.ok(rec.localizedName.mr.trim().length > 2);
    assert.ok(rec.localizedName.hi.trim().length > 2);
  }
});

test('getDistinctNagarsevakWards, Admin Ward A-I counts, localization & filterNagarsevaks work across EN, MR, HI', () => {
  const wards = getDistinctNagarsevakWards(BVA_NAGARSEVAKS_2026);
  assert.deepEqual(wards, [2, 5, 6, 10, 11, 15, 16, 17, 18, 21, 22, 23]);
  assert.equal(countFullSweepWards(BVA_NAGARSEVAKS_2026), 9);

  const adminCounts = Object.fromEntries(ADMIN_WARD_DISTRIBUTION.map((d) => [d.ward, d.count]));
  assert.equal(adminCounts.A, 8);
  assert.equal(adminCounts.B, 11);
  assert.equal(adminCounts.C, 0);
  assert.equal(adminCounts.D, 12);
  assert.equal(adminCounts.E, 4);
  assert.equal(adminCounts.F, 3);
  assert.equal(adminCounts.G, 1);
  assert.equal(adminCounts.H, 4);
  assert.equal(adminCounts.I, 0);
  assert.deepEqual(getDistinctAdminWards(BVA_NAGARSEVAKS_2026), ['A', 'B', 'D', 'E', 'F', 'G', 'H']);

  const first = BVA_NAGARSEVAKS_2026[0];
  assert.equal(getLocalizedNagarsevakName(first, 'en'), 'Rina Umakant Wagh');
  assert.equal(getLocalizedNagarsevakName(first, 'mr'), 'रीना उमाकांत वाघ');
  assert.equal(getLocalizedNagarsevakName(first, 'hi'), 'रीना उमाकांत वाघ');
  assert.equal(formatLocalizedSeatLabel(first, 'mr'), 'प्रभाग 2 · जागा अ · प्रशासकीय प्रभाग A');
  assert.equal(formatLocalizedSeatLabel(first, 'hi'), 'वार्ड 2 · सीट A · प्रशासनिक वार्ड A');
  assert.equal(formatLocalizedSeatLabel(first, 'en'), 'Electoral Ward 2 · Seat A · Admin Ward A');

  // Filter by electoral ward
  const ward2 = filterNagarsevaks(BVA_NAGARSEVAKS_2026, { ward: 2 });
  assert.equal(ward2.length, 4);

  // Filter by administrative ward D (12 corporators)
  const adminD = filterNagarsevaks(BVA_NAGARSEVAKS_2026, { adminWard: 'D' });
  assert.equal(adminD.length, 12);

  // Search by English name, Devanagari name, seat, and Sr. No.
  const byEnName = filterNagarsevaks(BVA_NAGARSEVAKS_2026, { query: 'Ashok Gajanan Shelke' });
  assert.equal(byEnName.length, 1);
  assert.equal(byEnName[0].seat, '22A');

  const byMrName = filterNagarsevaks(BVA_NAGARSEVAKS_2026, { query: 'शेळके' });
  assert.equal(byMrName.length, 1);
  assert.equal(byMrName[0].seat, '22A');

  const bySeat = filterNagarsevaks(BVA_NAGARSEVAKS_2026, { query: '21a' });
  assert.equal(bySeat.length, 1);
  assert.equal(bySeat[0].name, 'Vishal Ramesh Jadhav');

  const bySrNo = filterNagarsevaks(BVA_NAGARSEVAKS_2026, { query: '36' });
  assert.equal(bySrNo.length, 1);
  assert.equal(bySrNo[0].seat, '22A');
});

test('computeNagarsevakScrollMetrics computes progress, bottom detection, and non-scrollable bounds', () => {
  const atTop = computeNagarsevakScrollMetrics(0, 1200, 600, 43);
  assert.equal(atTop.canScroll, true);
  assert.equal(atTop.progressPct, 0);
  assert.equal(atTop.isAtBottom, false);

  const atMid = computeNagarsevakScrollMetrics(300, 1200, 600, 43);
  assert.equal(atMid.progressPct, 50);
  assert.equal(atMid.isAtBottom, false);

  const atBottom = computeNagarsevakScrollMetrics(596, 1200, 600, 43);
  assert.equal(atBottom.isAtBottom, true);

  const fitsViewport = computeNagarsevakScrollMetrics(0, 500, 600, 4);
  assert.equal(fitsViewport.canScroll, false);
  assert.equal(fitsViewport.progressPct, 100);
  assert.equal(fitsViewport.isAtBottom, true);

  const empty = computeNagarsevakScrollMetrics(0, 0, 600, 0);
  assert.equal(empty.canScroll, false);
  assert.equal(empty.progressPct, 0);
});
