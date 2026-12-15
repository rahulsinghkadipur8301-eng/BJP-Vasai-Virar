import test from 'node:test';
import assert from 'node:assert/strict';
import { PNG } from 'pngjs';
import {
  A4_CARDS_PER_SHEET,
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  assembleBulkMembershipCardsPdf,
  buildBulkCardPdfFilename,
  buildCardModelFromBatchMember,
  calculateExpectedPdfPageCount,
  computeA4SheetPlacements,
  getRenderDimensionsForDpi,
  splitCardsIntoPdfParts
} from './bulkCardPdf';
import { CARD_HEIGHT_MM, CARD_WIDTH_MM } from './membershipRules';

function makeValidTinyPngDataUrl(): string {
  const png = new PNG({ width: 4, height: 4 });
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i] = 255;
    png.data[i + 1] = 107;
    png.data[i + 2] = 0;
    png.data[i + 3] = 255;
  }
  return `data:image/png;base64,${PNG.sync.write(png).toString('base64')}`;
}
const TINY_PNG_DATA_URL = makeValidTinyPngDataUrl();

test('calculateExpectedPdfPageCount accurately computes CR80 Duplex and A4 10-up sheet page counts', () => {
  assert.equal(calculateExpectedPdfPageCount(0, 'cr80_duplex', 'both'), 0);
  assert.equal(calculateExpectedPdfPageCount(1, 'cr80_duplex', 'both'), 2);
  assert.equal(calculateExpectedPdfPageCount(50, 'cr80_duplex', 'both'), 100);
  assert.equal(calculateExpectedPdfPageCount(50, 'cr80_duplex', 'front_only'), 50);

  // A4 10-up: 1..10 cards = 1 front sheet + 1 back sheet = 2 pages; 11 cards = 4 pages
  assert.equal(calculateExpectedPdfPageCount(1, 'a4_sheet_10up', 'both'), 2);
  assert.equal(calculateExpectedPdfPageCount(10, 'a4_sheet_10up', 'both'), 2);
  assert.equal(calculateExpectedPdfPageCount(11, 'a4_sheet_10up', 'both'), 4);
  assert.equal(calculateExpectedPdfPageCount(25, 'a4_sheet_10up', 'both'), 6);
  assert.equal(calculateExpectedPdfPageCount(25, 'a4_sheet_10up', 'front_only'), 3);
});

test('computeA4SheetPlacements fits 10 CR80 cards cleanly inside A4 and mirrors back columns for duplex alignment', () => {
  const fronts = computeA4SheetPlacements(A4_CARDS_PER_SHEET, false);
  const backs = computeA4SheetPlacements(A4_CARDS_PER_SHEET, true);

  assert.equal(fronts.length, 10);
  assert.equal(backs.length, 10);

  for (let i = 0; i < 10; i += 1) {
    const f = fronts[i];
    const b = backs[i];
    // Every card must remain strictly inside A4 bounds with positive margins
    assert.ok(f.xMm > 0 && f.xMm + f.widthMm < A4_WIDTH_MM);
    assert.ok(f.yMm > 0 && f.yMm + f.heightMm < A4_HEIGHT_MM);
    assert.equal(f.widthMm, CARD_WIDTH_MM);
    assert.equal(f.heightMm, CARD_HEIGHT_MM);
    // Same row, horizontally swapped column so long-edge duplex flip aligns Front & Back
    assert.equal(b.row, f.row);
    assert.equal(b.col, 1 - f.col);
    assert.equal(b.yMm, f.yMm);
    assert.notEqual(b.xMm, f.xMm);
  }
});

test('splitCardsIntoPdfParts and buildBulkCardPdfFilename handle multi-part batches and filter labels cleanly', () => {
  const items = Array.from({ length: 250 }, (_, idx) => idx + 1);
  const parts = splitCardsIntoPdfParts(items, 120);
  assert.equal(parts.length, 3);
  assert.equal(parts[0].length, 120);
  assert.equal(parts[1].length, 120);
  assert.equal(parts[2].length, 10);

  const singleFile = buildBulkCardPdfFilename({
    dateLabel: '2026-12-15',
    wardLabel: 'Ward-19',
    genderLabel: 'Women',
    layout: 'cr80_duplex',
    cardCount: 42
  });
  assert.equal(singleFile, 'BJP-Member-Cards-2026-12-15-Ward-19-Women-PVC-CR80-Duplex-42cards.pdf');

  const partFile = buildBulkCardPdfFilename({
    dateLabel: 'All-Dates',
    layout: 'a4_sheet_10up',
    cardCount: 120,
    partIndex: 2,
    totalParts: 3
  });
  assert.equal(partFile, 'BJP-Member-Cards-All-Dates-A4-10up-PVC-120cards-part2of3.pdf');
});

test('getRenderDimensionsForDpi returns exact 300 DPI and 600 DPI presets', () => {
  const bulk = getRenderDimensionsForDpi('300dpi');
  assert.equal(bulk.width, 1011);
  assert.equal(bulk.height, 638);
  assert.equal(bulk.imageFormat, 'JPEG');

  const ultra = getRenderDimensionsForDpi('600dpi');
  assert.equal(ultra.width, 2022);
  assert.equal(ultra.height, 1275);
  assert.equal(ultra.imageFormat, 'PNG');
});

test('assembleBulkMembershipCardsPdf generates valid multi-card CR80 Duplex and A4 10-up PDFs', () => {
  const sampleCards = Array.from({ length: 12 }, (_, idx) => ({
    membershipCode: `BJPVV-T00${String(idx + 1).padStart(2, '0')}`,
    frontDataUrl: TINY_PNG_DATA_URL,
    backDataUrl: TINY_PNG_DATA_URL,
    imageFormat: 'PNG' as const
  }));

  // 1. CR80 Duplex: 12 cards => 24 alternating Front/Back pages at exact CR80 dimensions
  const duplexPdf = assembleBulkMembershipCardsPdf(sampleCards, {
    layout: 'cr80_duplex',
    sides: 'both'
  });
  assert.equal(duplexPdf.getNumberOfPages(), 24);
  const duplexSize = duplexPdf.internal.pageSize;
  assert.ok(Math.abs(duplexSize.getWidth() - CARD_WIDTH_MM) < 0.2);
  assert.ok(Math.abs(duplexSize.getHeight() - CARD_HEIGHT_MM) < 0.2);
  const duplexBytes = duplexPdf.output('arraybuffer');
  const duplexHeader = new TextDecoder().decode(new Uint8Array(duplexBytes).slice(0, 5));
  assert.equal(duplexHeader, '%PDF-');

  // 2. A4 10-up Sheet: 12 cards => 2 sheet pairs (Fronts 1-10, Backs 1-10, Fronts 11-12, Backs 11-12) = 4 pages
  const a4Pdf = assembleBulkMembershipCardsPdf(sampleCards, {
    layout: 'a4_sheet_10up',
    sides: 'both'
  });
  assert.equal(a4Pdf.getNumberOfPages(), 4);
  const a4Size = a4Pdf.internal.pageSize;
  assert.ok(Math.abs(a4Size.getWidth() - A4_WIDTH_MM) < 0.2);
  assert.ok(Math.abs(a4Size.getHeight() - A4_HEIGHT_MM) < 0.2);
});

test('buildCardModelFromBatchMember builds official card model while never exposing gender or motherTongue on card', () => {
  const model = buildCardModelFromBatchMember(
    {
      membershipCode: 'BJPVV-9K2M4',
      fullName: 'Sunita Deshmukh',
      bloodGroup: 'B+',
      locality: 'Oswal Nagari',
      stationTown: 'NALASOPARA',
      residentialWardNumber: 19,
      wardJurisdiction: 'VVCMC',
      cardLanguage: 'mr',
      photoUrl: '/api/memberships/photos/test-key?sc=staff',
      issuedAt: '2026-12-15T06:30:00.000Z',
      qrUrl: 'https://bjpvasaivirar.vercel.app/?card=BJPVV-9K2M4#bva-membership',
      recordStatus: 'active',
      dateOfBirth: '1988-08-20',
      address: 'B-102, Oswal Nagari, Nalasopara East',
      pinCode: '401209',
      piiAuthorized: true
    },
    'https://bjpvasaivirar.vercel.app'
  );

  assert.equal(model.membershipCode, 'BJPVV-9K2M4');
  assert.equal(model.fullName, 'Sunita Deshmukh');
  assert.equal(model.bloodGroup, 'B+');
  assert.equal(model.hasPersonalAccess, true);
  assert.equal('gender' in model, false);
  assert.equal('motherTongue' in model, false);
});
