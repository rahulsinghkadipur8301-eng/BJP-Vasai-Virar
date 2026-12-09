import * as THREE from 'three';
import {
  BJP_LOTUS_DEEP_SAFFRON_HEX,
  BJP_LOTUS_GREEN_HEX,
  BJP_LOTUS_SAFFRON_HEX
} from '../three/bvaWhistleGeometry';

export const BVA_WHISTLE_GOLD_HEX = BJP_LOTUS_SAFFRON_HEX;
export const BVA_DEEP_NAVY_HEX = BJP_LOTUS_DEEP_SAFFRON_HEX;
export const BVA_ROYAL_BLUE_HEX = BJP_LOTUS_GREEN_HEX;

export interface BvaWhistleMaterialSet {
  materials: THREE.Material[];
  primaryBodyMaterial: THREE.MeshPhysicalMaterial | null;
  primaryBorderMaterial: THREE.MeshPhysicalMaterial | null;
  applyPresence: (presenceOpacity: number) => void;
  dispose: () => void;
}

export function createWhistlePresenceController(root: THREE.Object3D): BvaWhistleMaterialSet {
  const uniqueMaterials = new Set<THREE.Material>();
  let primaryBodyMaterial: THREE.MeshPhysicalMaterial | null = null;
  let primaryBorderMaterial: THREE.MeshPhysicalMaterial | null = null;

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < mats.length; i++) {
        const mat = mats[i];
        uniqueMaterials.add(mat);
        if (
          obj.name === 'Lotus_MainSaffronBody' &&
          mat instanceof THREE.MeshPhysicalMaterial
        ) {
          primaryBodyMaterial = mat;
        }
        if (
          obj.name === 'Lotus_DeepSaffronBorder' &&
          mat instanceof THREE.MeshPhysicalMaterial
        ) {
          primaryBorderMaterial = mat;
        }
      }
    }
  });

  const materials = Array.from(uniqueMaterials);

  const applyPresence = (presenceOpacity: number) => {
    const clamped = THREE.MathUtils.clamp(presenceOpacity, 0, 1);
    const targetOpacity = clamped >= 0.85 ? 1.0 : 0.56 + clamped * 0.48;
    const needsTransparent = targetOpacity < 0.99;

    for (let i = 0; i < materials.length; i++) {
      const mat = materials[i];
      if (mat.transparent !== needsTransparent) {
        mat.transparent = needsTransparent;
        mat.needsUpdate = true;
      }
      mat.opacity = targetOpacity;
      mat.depthWrite = true;
    }
  };

  const dispose = () => {
    for (let i = 0; i < materials.length; i++) {
      materials[i].dispose();
    }
  };

  return {
    materials,
    primaryBodyMaterial,
    primaryBorderMaterial,
    applyPresence,
    dispose
  };
}
