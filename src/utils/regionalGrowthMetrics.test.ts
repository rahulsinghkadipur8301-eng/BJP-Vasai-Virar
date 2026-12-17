import assert from 'node:assert/strict';
import test from 'node:test';
import {
  REGIONAL_GROWTH_ACCORDION_LABELS,
  getRegionalImpactStats,
  getSamitiWardBeneficiaryBreakdown,
  pickLocalizedText
} from './regionalGrowthMetrics.ts';

test('Regional impact stats align with verified Surya, VVCMC, and Rail dossier numbers', () => {
  const stats = getRegionalImpactStats();
  assert.equal(stats.length, 4);

  const water = stats.find((s) => s.id === 'surya-water');
  assert.equal(water?.value.en, '185 / 403 MLD');

  const beneficiaries = stats.find((s) => s.id === 'phase1-beneficiaries');
  assert.equal(beneficiaries?.value.en, '~14 Lakh');

  const wards = stats.find((s) => s.id === 'vvcmc-ward-reach');
  assert.equal(wards?.value.en, '43 / 115');

  const rail = stats.find((s) => s.id === 'rail-corridor');
  assert.equal(rail?.value.en, '~64 km · 2 HSR');
});

test('Samiti breakdown reconciles all 29 Prabhags, 115 total seats, and 43 BJP corporators with zero BVA leakage', () => {
  const rows = getSamitiWardBeneficiaryBreakdown();
  assert.equal(rows.length, 9);

  const totalSeats = rows.reduce((sum, r) => sum + r.totalWardSeats, 0);
  const totalBjp = rows.reduce((sum, r) => sum + r.bjpCorporators, 0);
  const allPrabhags = rows.flatMap((r) => [...r.prabhags]).sort((a, b) => a - b);

  assert.equal(totalSeats, 115);
  assert.equal(totalBjp, 43);
  assert.equal(allPrabhags.length, 29);
  assert.deepEqual(
    allPrabhags,
    Array.from({ length: 29 }, (_, idx) => idx + 1)
  );

  // Confirm no BVA string anywhere in serialized output
  const serialized = JSON.stringify({ stats: getRegionalImpactStats(), rows, labels: REGIONAL_GROWTH_ACCORDION_LABELS });
  assert.equal(/\bbva\b/i.test(serialized), false);
});

test('Regional growth labels and metrics localize cleanly across EN, MR, and HI', () => {
  for (const lang of ['en', 'mr', 'hi'] as const) {
    assert.ok(pickLocalizedText(REGIONAL_GROWTH_ACCORDION_LABELS.toggleExpand, lang).length > 4);
    assert.ok(pickLocalizedText(REGIONAL_GROWTH_ACCORDION_LABELS.toggleCollapse, lang).length > 4);
    for (const stat of getRegionalImpactStats()) {
      assert.ok(pickLocalizedText(stat.label, lang).length > 3);
      assert.ok(pickLocalizedText(stat.value, lang).length > 2);
    }
  }
});
