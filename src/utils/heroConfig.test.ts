import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_COPY,
  HERO_ENTRANCE_TIMELINE,
  getHeroEntranceTotalSeconds,
  getLocalizedHeroText
} from './heroConfig';

test('English Hero copy uses verified BJP Vasai Virar Palghar labels and all 4 user-supplied portrait tiles', () => {
  assert.equal(HERO_COPY.headline.en, 'Bharatiya Janata Party — Vasai Virar Palghar');
  assert.equal(HERO_COPY.proposedIdentityLine.en, 'Leadership • Organisation • Public Information');
  assert.equal(HERO_COPY.leaders.length, 4);

  const ids = HERO_COPY.leaders.map((l) => l.id);
  assert.deepEqual(ids, ['modi-shah', 'devendra-fadnavis', 'sneha-dube-pandit', 'rajan-naik']);

  assert.equal(HERO_COPY.leaders[0].image, '/images/leaders/modi_shah_cutout.png');
  assert.equal(HERO_COPY.leaders[1].image, '/images/leaders/devendra_fadnavis.png');
  assert.equal(HERO_COPY.leaders[2].image, '/images/leaders/sneha_dube_pandit.png');
  assert.equal(HERO_COPY.leaders[3].image, '/images/leaders/rajan_naik.png');
});

test('Marathi and Hindi hero labels and proposed identity lines remain authentic across languages', () => {
  assert.equal(HERO_COPY.headline.mr, 'भारतीय जनता पक्ष — वसई विरार पालघर');
  assert.equal(HERO_COPY.headline.hi, 'भारतीय जनता पार्टी — वसई विरार पालघर');
  assert.equal(HERO_COPY.proposedIdentityLine.mr, 'नेतृत्व • संघटना • जनमाहिती');
  assert.equal(HERO_COPY.proposedIdentityLine.hi, 'नेतृत्व • संगठन • जनसूचना');

  for (const lang of ['en', 'mr', 'hi'] as const) {
    assert.ok(getLocalizedHeroText(HERO_COPY.subtitle, lang).length > 30);
    assert.ok(getLocalizedHeroText(HERO_COPY.disclosureShort, lang).length > 15);
    for (const leader of HERO_COPY.leaders) {
      assert.ok(getLocalizedHeroText(leader.name, lang).length > 3);
      assert.ok(getLocalizedHeroText(leader.role, lang).length > 5);
    }
  }
});

test('Hero entrance choreography stays within refined 0.9s to 1.6s budget and monotonic sequence', () => {
  const total = getHeroEntranceTotalSeconds();
  assert.ok(total >= 0.9 && total <= 1.6, `Expected total ${total}s to be within 0.9s..1.6s`);

  assert.ok(HERO_ENTRANCE_TIMELINE.background.delay <= HERO_ENTRANCE_TIMELINE.eyebrow.delay);
  assert.ok(HERO_ENTRANCE_TIMELINE.eyebrow.delay < HERO_ENTRANCE_TIMELINE.heading.delay);
  assert.ok(HERO_ENTRANCE_TIMELINE.heading.delay < HERO_ENTRANCE_TIMELINE.portrait.delay);
  assert.ok(HERO_ENTRANCE_TIMELINE.portrait.delay < HERO_ENTRANCE_TIMELINE.caption.delay);
  assert.ok(HERO_ENTRANCE_TIMELINE.caption.delay < HERO_ENTRANCE_TIMELINE.cta.delay);
});
