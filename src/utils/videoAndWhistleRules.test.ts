import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import {
  BJP_LOTUS_DEEP_SAFFRON_HEX,
  BJP_LOTUS_SAFFRON_HEX,
  buildBvaWhistleModel,
  computeWhistleCameraDistance,
  evaluateWhistleOpeningPose,
  WHISTLE_OPENING_DURATION_MS
} from '../components/three/bvaWhistleGeometry';
import {
  selectVideoTransition,
  shouldAllowMutedAutoplay
} from './videoGalleryRules';
import {
  detectActiveHomeSection,
  getHomeSectionIdForRoute,
  segmentDevanagariGraphemes
} from './scrollSpyRules';
import { GOVERNMENT_SCHEMES, WORK_CATEGORIES } from '../data/dossier/workDossier';

test('shouldAllowMutedAutoplay enforces viewport, tab visibility, reduced-motion, saveData, and manual pause', () => {
  assert.equal(
    shouldAllowMutedAutoplay({
      isInViewport: true,
      isTabVisible: true,
      prefersReducedMotion: false,
      saveData: false,
      userManuallyPaused: false
    }),
    true
  );

  assert.equal(
    shouldAllowMutedAutoplay({
      isInViewport: false,
      isTabVisible: true,
      prefersReducedMotion: false,
      saveData: false,
      userManuallyPaused: false
    }),
    false
  );

  assert.equal(
    shouldAllowMutedAutoplay({
      isInViewport: true,
      isTabVisible: false,
      prefersReducedMotion: false,
      saveData: false,
      userManuallyPaused: false
    }),
    false
  );

  assert.equal(
    shouldAllowMutedAutoplay({
      isInViewport: true,
      isTabVisible: true,
      prefersReducedMotion: true,
      saveData: false,
      userManuallyPaused: false
    }),
    false
  );

  assert.equal(
    shouldAllowMutedAutoplay({
      isInViewport: true,
      isTabVisible: true,
      prefersReducedMotion: false,
      saveData: true,
      userManuallyPaused: false
    }),
    false
  );

  assert.equal(
    shouldAllowMutedAutoplay({
      isInViewport: true,
      isTabVisible: true,
      prefersReducedMotion: false,
      saveData: false,
      userManuallyPaused: true
    }),
    false
  );
});

test('selectVideoTransition switches single active video and always resets to muted', () => {
  const initial = {
    activeVideoId: 'vid-01',
    isMuted: false,
    userManuallyPaused: true,
    embedError: true
  };
  const next = selectVideoTransition(initial, 'vid-02');
  assert.equal(next.activeVideoId, 'vid-02');
  assert.equal(next.isMuted, true);
  assert.equal(next.userManuallyPaused, false);
  assert.equal(next.embedError, false);
});

test('buildBvaWhistleModel builds Saffron (#FF6B00) + Deep Saffron (#B44300) + Lotus Green (#138808) 3D BJP Lotus geometry', () => {
  const { root, metadata } = buildBvaWhistleModel();
  assert.ok(metadata.meshCount >= 22, `Expected multi-part 3D lotus petals & sepals, got ${metadata.meshCount}`);
  assert.ok(metadata.triangleCount >= 3000, `Expected detailed lotus geometry, got ${metadata.triangleCount}`);
  assert.equal(metadata.hasFrontGlobe, false);
  assert.equal(metadata.hasBackGlobe, false);
  assert.equal(metadata.bodyColorHex, BJP_LOTUS_SAFFRON_HEX);
  assert.equal(metadata.borderColorHex, BJP_LOTUS_DEEP_SAFFRON_HEX);
  assert.ok(metadata.boundingBoxSize.z >= 0.8, 'Lotus must have genuine physical 3D depth');

  const mainBody = root.getObjectByName('Lotus_MainSaffronBody') as THREE.Mesh | undefined;
  assert.ok(mainBody, 'Lotus_MainSaffronBody must exist');
  assert.ok(root.getObjectByName('Lotus_DeepSaffronBorder'), 'Lotus_DeepSaffronBorder must exist');
  assert.ok(root.getObjectByName('Lotus_GreenBaseCollar'), 'Lotus_GreenBaseCollar must exist');
  assert.ok(root.getObjectByName('Lotus_GoldenReceptacle'), 'Lotus_GoldenReceptacle must exist');
});

test('computeWhistleCameraDistance & evaluateWhistleOpeningPose prevent clipping and traverse all 6 showcase stages', () => {
  const distSquare = computeWhistleCameraDistance({
    boundingSphereRadius: 2.22,
    fovDeg: 30,
    aspect: 1.0
  });
  const distNarrow = computeWhistleCameraDistance({
    boundingSphereRadius: 2.22,
    fovDeg: 30,
    aspect: 0.7
  });
  assert.ok(distSquare > 8 && distSquare < 15);
  assert.ok(distNarrow > distSquare, 'Narrower viewport must pull camera back to avoid clipping');

  const stages = [
    evaluateWhistleOpeningPose(200).stage,
    evaluateWhistleOpeningPose(1400).stage,
    evaluateWhistleOpeningPose(2800).stage,
    evaluateWhistleOpeningPose(4300).stage,
    evaluateWhistleOpeningPose(5700).stage,
    evaluateWhistleOpeningPose(WHISTLE_OPENING_DURATION_MS + 100).stage
  ];
  assert.deepEqual(stages, [
    'intro-3q',
    'front-face',
    'thickness-profile',
    'back-face',
    'settle',
    'ambient'
  ]);
});

test('Verified user-supplied BJP leader portraits and 14 central & state government schemes exist cleanly', async () => {
  const { PRINCIPAL_LEADERS } = await import('../data/dossier/leadersDossier');
  assert.ok(PRINCIPAL_LEADERS.length >= 7);

  const requiredPortraits = [
    'modi_shah_cutout.png',
    'devendra_fadnavis.png',
    'sneha_dube_pandit.png',
    'rajan_naik.png'
  ];
  for (const file of requiredPortraits) {
    const diskPath = path.join(process.cwd(), 'public', 'images', 'leaders', file);
    assert.equal(fs.existsSync(diskPath), true, `Missing user-supplied leader portrait: ${diskPath}`);
  }

  assert.equal(GOVERNMENT_SCHEMES.length, 14);
  assert.ok(WORK_CATEGORIES.length >= 1);
});

test('Navbar scroll-spy resolves active section accurately and segmentDevanagariGraphemes keeps Marathi matras intact', () => {
  assert.equal(getHomeSectionIdForRoute('leadership'), 'home-leadership');
  assert.equal(getHomeSectionIdForRoute('jansampark-karyalay'), 'home-offices');
  assert.equal(getHomeSectionIdForRoute('elections'), 'home-elections');
  assert.equal(getHomeSectionIdForRoute('development'), 'home-development');
  assert.equal(getHomeSectionIdForRoute('membership'), 'home-membership');
  assert.equal(getHomeSectionIdForRoute('work'), 'home-national-schemes');

  const samples = [
    { route: 'home' as const, top: -900, bottom: -100 },
    { route: 'leadership' as const, top: -100, bottom: 500 },
    { route: 'jansampark-karyalay' as const, top: 500, bottom: 1600 },
    { route: 'elections' as const, top: 1600, bottom: 2400 }
  ];
  assert.equal(detectActiveHomeSection(samples, 220, 40), 'home');
  assert.equal(detectActiveHomeSection(samples, 220, 950), 'leadership');

  const scrolledToElections = [
    { route: 'home' as const, top: -2500, bottom: -1700 },
    { route: 'leadership' as const, top: -1700, bottom: -900 },
    { route: 'jansampark-karyalay' as const, top: -900, bottom: 100 },
    { route: 'elections' as const, top: 100, bottom: 900 }
  ];
  assert.equal(detectActiveHomeSection(scrolledToElections, 220, 2600), 'elections');

  const graphemes = segmentDevanagariGraphemes('भारतीय!');
  assert.deepEqual(graphemes, ['भा', 'र', 'ती', 'य', '!']);
});
