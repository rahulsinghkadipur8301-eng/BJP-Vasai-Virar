import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HERO_COPY,
  HERO_TRIO_ROTATION_MS,
  getHeroEntranceTotalSeconds,
  getLocalizedHeroText,
  getNextHeroTrioIndex
} from './heroConfig.ts';

test('Hero config defines Sabka Saath, Sabka Vikas, trio hero visual, and 3 primary leaders in Phase 5 order', () => {
  assert.equal(HERO_COPY.headline.en, 'BJP Vasai–Virar');
  assert.equal(HERO_COPY.eyebrow.en, 'Vasai · Virar · Nalasopara · Palghar');
  assert.equal(HERO_COPY.sabkaSaath.headline.en, 'Sabka Saath');
  assert.equal(HERO_COPY.sabkaVikas.headline.en, 'Sabka Vikas');
  assert.equal(HERO_COPY.heroTrioImage, '/images/artwork/homepage_hero_trio.png');
  assert.equal(HERO_COPY.palgharMapImage, '/images/artwork/palghar_3d_map.png');

  assert.equal(HERO_COPY.leaders.length, 3);
  assert.deepEqual(
    HERO_COPY.leaders.map((l) => l.id),
    ['hemant-savara', 'rajan-naik', 'sneha-dube-pandit']
  );

  assert.equal(HERO_COPY.leaders[0].image, '/images/leaders/hemant_savara.png');
  assert.equal(HERO_COPY.leaders[1].image, '/images/leaders/rajan_naik.png');
  assert.equal(HERO_COPY.leaders[2].image, '/images/leaders/sneha_dube_pandit.png');
});

test('Hero trio slideshow includes all 3 portraits and rotates every 2.5 seconds cleanly with matching Left-to-Right captions', () => {
  assert.equal(HERO_TRIO_ROTATION_MS, 2500);
  assert.equal(HERO_COPY.heroTrioSlides.length, 3);
  assert.deepEqual(
    HERO_COPY.heroTrioSlides.map((s) => s.webp),
    [
      '/images/artwork/homepage_hero_trio.webp',
      '/images/artwork/homepage_hero_trio_festive.webp',
      '/images/artwork/homepage_hero_trio_lotus_scarves.webp'
    ]
  );
  // Slide 0: Hemant left, Rajan center, Sneha right
  assert.ok(HERO_COPY.heroTrioSlides[0].captionDesktop.en.startsWith('MP Dr. Hemant Vishnu Savara'));
  assert.ok(HERO_COPY.heroTrioSlides[0].captionDesktop.en.includes('· MLA Rajan Balkrishna Naik (Nalasopara) ·'));
  // Slide 1: Hemant left, Sneha center, Rajan right
  assert.ok(HERO_COPY.heroTrioSlides[1].captionDesktop.en.startsWith('MP Dr. Hemant Vishnu Savara'));
  assert.ok(HERO_COPY.heroTrioSlides[1].captionDesktop.en.includes('· MLA Sneha Dube Pandit (Vasai) ·'));
  // Slide 2: Rajan left, Hemant center, Sneha right
  assert.ok(HERO_COPY.heroTrioSlides[2].captionDesktop.en.startsWith('MLA Rajan Balkrishna Naik'));
  assert.ok(HERO_COPY.heroTrioSlides[2].captionDesktop.en.includes('· MP Dr. Hemant Vishnu Savara (Palghar) ·'));

  assert.equal(getNextHeroTrioIndex(0, 3), 1);
  assert.equal(getNextHeroTrioIndex(1, 3), 2);
  assert.equal(getNextHeroTrioIndex(2, 3), 0);
  assert.equal(getNextHeroTrioIndex(0, 0), 0);
});

test('Hero copy is localized across Marathi, English, and Hindi', () => {
  assert.equal(HERO_COPY.headline.mr, 'भाजप वसई–विरार');
  assert.equal(HERO_COPY.headline.hi, 'भाजपा वसई–विरार');
  assert.equal(HERO_COPY.sabkaSaath.headline.mr, 'सबका साथ');
  assert.equal(HERO_COPY.sabkaVikas.headline.mr, 'सबका विकास');
  for (const lang of ['mr', 'en', 'hi'] as const) {
    assert.ok(getLocalizedHeroText(HERO_COPY.sabkaSaath.body, lang).length > 30);
    assert.ok(getLocalizedHeroText(HERO_COPY.sabkaVikas.body, lang).length > 30);
    assert.ok(getLocalizedHeroText(HERO_COPY.primaryCta, lang).length > 6);
  }
});

test('Hero entrance choreography completes well under 1.2s', () => {
  const total = getHeroEntranceTotalSeconds();
  assert.ok(total > 0.3 && total <= 1.2, `Expected fast hero entrance, got ${total}s`);
});
