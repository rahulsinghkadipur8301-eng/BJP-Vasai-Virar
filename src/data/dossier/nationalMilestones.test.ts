import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NATIONAL_MILESTONES,
  getNationalMilestoneCounts,
  getVisibleMilestonesView
} from './nationalMilestones';

test('NATIONAL_MILESTONES contains 20 ordered records with complete EN/MR/HI copy and local WebP images', () => {
  assert.equal(NATIONAL_MILESTONES.length, 20);

  NATIONAL_MILESTONES.forEach((item, idx) => {
    const expectedNum = String(idx + 1).padStart(2, '0');
    assert.equal(item.number, expectedNum);
    assert.ok(item.title.en.trim().length > 0, `Missing EN title for ${expectedNum}`);
    assert.ok(item.title.mr.trim().length > 0, `Missing MR title for ${expectedNum}`);
    assert.ok(item.title.hi.trim().length > 0, `Missing HI title for ${expectedNum}`);
    assert.ok(item.summary.en.trim().length > 0, `Missing EN summary for ${expectedNum}`);
    assert.ok(item.summary.mr.trim().length > 0, `Missing MR summary for ${expectedNum}`);
    assert.ok(item.summary.hi.trim().length > 0, `Missing HI summary for ${expectedNum}`);
    assert.ok(item.imageAlt.en.trim().length > 0, `Missing EN alt for ${expectedNum}`);
    assert.ok(
      item.imageSrc.startsWith('/images/milestones/milestone-') && item.imageSrc.endsWith('.webp'),
      `Item ${expectedNum} must use local WebP without publisher hotlinks`
    );
    assert.equal(item.imageWidth, 960);
    assert.equal(item.imageHeight, 540);
  });
});

test('category counts and deduplicated feature/grid views behave strictly per specification', () => {
  const counts = getNationalMilestoneCounts(NATIONAL_MILESTONES);
  assert.deepEqual(counts, {
    all: 20,
    reforms: 6,
    landmarks: 3,
    economy: 4,
    'public-services': 7
  });

  // In "all" view: item 01 appears ONLY as featuredItem, remaining 19 appear in gridItems
  const allView = getVisibleMilestonesView(NATIONAL_MILESTONES, 'all');
  assert.equal(allView.featuredItem?.number, '01');
  assert.equal(allView.gridItems.length, 19);
  assert.equal(allView.gridItems[0]?.number, '02');
  assert.equal(allView.gridItems[18]?.number, '20');
  assert.equal(
    allView.gridItems.some((item) => item.number === '01'),
    false,
    'Featured item 01 must never repeat in the grid'
  );

  // In filtered "reforms" view: featuredItem is hidden and item 01 appears ONCE in gridItems
  const reformsView = getVisibleMilestonesView(NATIONAL_MILESTONES, 'reforms');
  assert.equal(reformsView.featuredItem, null);
  assert.equal(reformsView.gridItems.length, 6);
  assert.equal(reformsView.gridItems[0]?.number, '01');
  assert.equal(
    reformsView.gridItems.filter((item) => item.number === '01').length,
    1
  );
});

test('editorial integrity rules hold for item 01 PIB briefing and item 03 Ayodhya attribution', () => {
  const item01 = NATIONAL_MILESTONES[0];
  assert.equal(
    item01.verifiedSource?.url,
    'https://www.pib.gov.in/PressNoteDetails.aspx?ModuleId=3&NoteId=161045&id=161045&lang=1&reg=3'
  );
  assert.match(item01.summary.en, /850 seats/i);
  assert.match(item01.institutionalNote.en, /2023/i);
  assert.match(item01.institutionalNote.en, /2026/i);

  const item03 = NATIONAL_MILESTONES[2];
  assert.match(item03.summary.en, /temple trust oversaw construction/i);
  assert.match(item03.institutionalNote.en, /not a government-built/i);
});
