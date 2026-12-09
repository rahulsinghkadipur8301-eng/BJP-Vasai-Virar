import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {
  BJP_LOTUS_DEEP_SAFFRON_HEX,
  BJP_LOTUS_SAFFRON_HEX,
  buildBvaWhistleModel,
  WHISTLE_BLUE_BORDER_HEX,
  WHISTLE_DARK_YELLOW_HEX
} from '../components/three/bvaWhistleGeometry';
import {
  BVA_DEEP_NAVY_HEX,
  BVA_WHISTLE_GOLD_HEX
} from '../components/bva3d/WhistleMaterial';
import {
  buildSharedBvaWhistleInstance,
  collectWhistleMeshNames
} from '../components/bva3d/WhistleModel';

function countTriangles(root: THREE.Object3D): number {
  let total = 0;
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry) {
      const geo = obj.geometry;
      if (geo.index) {
        total += geo.index.count / 3;
      } else {
        const pos = geo.getAttribute('position');
        if (pos) total += pos.count / 3;
      }
    }
  });
  return total;
}

test('Persistent background 3D BJP Lotus is 100% identical to the showcase 3D BJP Lotus (single source of truth)', () => {
  const reference = buildBvaWhistleModel();
  const background = buildSharedBvaWhistleInstance();

  const refMeshNames = collectWhistleMeshNames(reference.root);
  const bgMeshNames = collectWhistleMeshNames(background.root);

  assert.deepEqual(
    bgMeshNames,
    refMeshNames,
    'Background lotus meshes must match showcase lotus meshes 100%'
  );
  assert.equal(background.metadata.meshCount, reference.metadata.meshCount);
  assert.equal(countTriangles(background.root), countTriangles(reference.root));

  // Verify canonical BJP Lotus components exist
  assert.ok(bgMeshNames.includes('Lotus_MainSaffronBody'), 'Expected canonical Saffron inner crown petal');
  assert.ok(bgMeshNames.includes('Lotus_DeepSaffronBorder'), 'Expected canonical Deep Saffron trim ring');
  assert.ok(bgMeshNames.includes('Lotus_GreenBaseCollar'), 'Expected canonical Lotus Green base collar');
  assert.ok(bgMeshNames.includes('Lotus_GoldenReceptacle'), 'Expected canonical Heritage Gold receptacle');

  // Strictly forbid any legacy whistle or globe meshes
  const forbiddenPatterns = [/whistle/i, /globe/i, /continent/i, /world/i, /lanyard/i, /windway/i];
  for (const name of bgMeshNames) {
    for (const pattern of forbiddenPatterns) {
      assert.ok(
        !pattern.test(name),
        `Lotus mesh "${name}" violates clean BJP Lotus specification (matched ${pattern})`
      );
    }
  }

  // Exact single-source Saffron (#FF6B00) + Deep Saffron (#B44300) palette parity
  assert.equal(BVA_WHISTLE_GOLD_HEX, WHISTLE_DARK_YELLOW_HEX);
  assert.equal(BVA_DEEP_NAVY_HEX, WHISTLE_BLUE_BORDER_HEX);
  assert.equal(BVA_WHISTLE_GOLD_HEX, BJP_LOTUS_SAFFRON_HEX);
  assert.equal(BVA_DEEP_NAVY_HEX, BJP_LOTUS_DEEP_SAFFRON_HEX);

  assert.ok(background.materials.primaryBodyMaterial, 'Expected primary saffron body material');
  assert.ok(background.materials.primaryBorderMaterial, 'Expected primary deep saffron border material');

  // Presence modulation stays strictly opaque at high presence (>= 0.85) and modulates cleanly when receded
  background.materials.applyPresence(1.0);
  assert.equal(background.materials.primaryBodyMaterial.opacity, 1.0);
  assert.equal(background.materials.primaryBodyMaterial.transparent, false);
  assert.equal(background.materials.primaryBodyMaterial.depthWrite, true);

  background.materials.applyPresence(0.5);
  assert.ok(
    background.materials.primaryBodyMaterial.opacity > 0.7 &&
      background.materials.primaryBodyMaterial.opacity < 0.9
  );
  assert.equal(background.materials.primaryBodyMaterial.transparent, true);

  // Clean GPU resource disposal
  background.materials.dispose();
  reference.root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => m?.dispose());
    }
  });
});
