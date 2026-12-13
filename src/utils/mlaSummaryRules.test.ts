import test from 'node:test';
import assert from 'node:assert/strict';
import { PALGHAR_ASSEMBLY_2024_RESULTS } from '../data/dossier/visionAndElections';
import {
  buildBjpMlaWinningSummary,
  formatIndianNumber,
  parseIndianNumber
} from './mlaSummaryRules';

test('parseIndianNumber and formatIndianNumber round-trip Indian comma notation', () => {
  assert.equal(parseIndianNumber('1,65,113'), 165113);
  assert.equal(parseIndianNumber('77,553'), 77553);
  assert.equal(parseIndianNumber(''), 0);
  assert.equal(formatIndianNumber(357180), '3,57,180');
});

test('buildBjpMlaWinningSummary extracts all 3 BJP MLA victories with Vasai-Virar seats first', () => {
  const summary = buildBjpMlaWinningSummary(PALGHAR_ASSEMBLY_2024_RESULTS);
  assert.equal(summary.totalBjpMlas, 3);
  assert.equal(summary.totalDistrictSeats, 6);
  assert.deepEqual(
    summary.winners.map((w) => w.constituencyNumber),
    [132, 133, 129]
  );
  assert.equal(summary.winners[0].votesNumeric, 165113);
  assert.equal(summary.winners[0].marginNumeric, 36875);
  assert.equal(summary.winners[0].barWidthPct, 100);
  assert.equal(summary.winners[1].votesNumeric, 77553);
  assert.equal(summary.winners[1].marginNumeric, 3153);
  assert.equal(summary.winners[2].votesNumeric, 114514);
  assert.equal(summary.winners[2].marginNumeric, 41408);
  assert.equal(summary.combinedVotes, 357180);
  assert.equal(summary.combinedMargin, 81436);
});
