import * as THREE from 'three';

export interface WhistleModelMetadata {
  meshCount: number;
  triangleCount: number;
  hasFrontGlobe: boolean;
  hasBackGlobe: boolean;
  hasBlueFineBorder: boolean;
  bodyColorHex: string;
  borderColorHex: string;
  boundingBoxSize: { x: number; y: number; z: number };
  boundingSphereRadius: number;
}

export interface WhistleOpeningPose {
  rotY: number;
  rotX: number;
  rotZ: number;
  scale: number;
  stage: 'intro-3q' | 'front-face' | 'thickness-profile' | 'back-face' | 'settle' | 'ambient';
}

export const WHISTLE_SETTLED_ROT_Y = -0.34;
export const WHISTLE_SETTLED_ROT_X = 0.12;
export const WHISTLE_OPENING_DURATION_MS = 6400;

export const BJP_LOTUS_SAFFRON_HEX = '#FF6B00';
export const BJP_LOTUS_DEEP_SAFFRON_HEX = '#B44300';
export const BJP_LOTUS_GREEN_HEX = '#138808';
export const BJP_LOTUS_GOLD_HEX = '#D4A000';

// Backward-compatible exported constants remapped to BJP Lotus palette
export const WHISTLE_DARK_YELLOW_HEX = BJP_LOTUS_SAFFRON_HEX;
export const WHISTLE_BODY_YELLOW_HEX = BJP_LOTUS_SAFFRON_HEX;
export const WHISTLE_BLUE_BORDER_HEX = BJP_LOTUS_DEEP_SAFFRON_HEX;

export function computeWhistleCameraDistance(params: {
  boundingSphereRadius: number;
  fovDeg: number;
  aspect: number;
  safetyMargin?: number;
}): number {
  const { boundingSphereRadius, fovDeg, aspect, safetyMargin = 1.18 } = params;
  const safeAspect = Math.max(aspect, 0.5);
  const vFovRad = THREE.MathUtils.degToRad(fovDeg);
  const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * safeAspect);
  const limitingFov = Math.min(vFovRad, hFovRad);
  return (Math.max(boundingSphereRadius, 1.4) / Math.sin(limitingFov / 2)) * safetyMargin;
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function evaluateWhistleOpeningPose(elapsedMs: number): WhistleOpeningPose {
  if (elapsedMs >= WHISTLE_OPENING_DURATION_MS) {
    return {
      rotY: WHISTLE_SETTLED_ROT_Y,
      rotX: WHISTLE_SETTLED_ROT_X,
      rotZ: 0,
      scale: 1,
      stage: 'ambient'
    };
  }

  const p = Math.max(0, elapsedMs / WHISTLE_OPENING_DURATION_MS);

  if (p < 0.16) {
    const k = easeInOutCubic(p / 0.16);
    return {
      rotY: THREE.MathUtils.lerp(-0.58, -0.06, k),
      rotX: THREE.MathUtils.lerp(0.18, 0.08, k),
      rotZ: THREE.MathUtils.lerp(-0.04, 0, k),
      scale: THREE.MathUtils.lerp(0.92, 1.0, k),
      stage: 'intro-3q'
    };
  }

  if (p < 0.32) {
    const k = easeInOutCubic((p - 0.16) / 0.16);
    return {
      rotY: THREE.MathUtils.lerp(-0.06, 0.12, k),
      rotX: THREE.MathUtils.lerp(0.08, 0.12, k),
      rotZ: 0,
      scale: 1,
      stage: 'front-face'
    };
  }

  if (p < 0.56) {
    const k = easeInOutCubic((p - 0.32) / 0.24);
    return {
      rotY: THREE.MathUtils.lerp(0.12, Math.PI * 0.62, k),
      rotX: THREE.MathUtils.lerp(0.12, 0.22, Math.sin(k * Math.PI)),
      rotZ: 0,
      scale: 1,
      stage: 'thickness-profile'
    };
  }

  if (p < 0.78) {
    const k = easeInOutCubic((p - 0.56) / 0.22);
    return {
      rotY: THREE.MathUtils.lerp(Math.PI * 0.62, Math.PI + 0.08, k),
      rotX: THREE.MathUtils.lerp(0.12, 0.1, k),
      rotZ: 0,
      scale: 1,
      stage: 'back-face'
    };
  }

  const k = easeInOutCubic((p - 0.78) / 0.22);
  const targetWrapY = Math.PI * 2 + WHISTLE_SETTLED_ROT_Y;
  return {
    rotY: THREE.MathUtils.lerp(Math.PI + 0.08, targetWrapY, k),
    rotX: THREE.MathUtils.lerp(0.1, WHISTLE_SETTLED_ROT_X, k),
    rotZ: 0,
    scale: 1,
    stage: 'settle'
  };
}

/**
 * Builds a single sculpted 3D Lotus petal using a smooth tapered teardrop ExtrudeGeometry
 * curved subtly along its spine for natural botanical volume.
 */
function createLotusPetalGeometry(length: number, halfWidth: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(
    halfWidth * 1.15,
    length * 0.28,
    halfWidth * 0.92,
    length * 0.74,
    0,
    length
  );
  shape.bezierCurveTo(
    -halfWidth * 0.92,
    length * 0.74,
    -halfWidth * 1.15,
    length * 0.28,
    0,
    0
  );
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: halfWidth * 0.075,
    bevelSegments: 3,
    curveSegments: 24,
    steps: 2
  });
  geo.translate(0, 0, -depth / 2);

  // Add subtle graceful cup curvature toward the center axis (+Z)
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, y / length));
    const cupZ = Math.sin(t * Math.PI) * 0.16 + (x * x) * 0.22;
    pos.setZ(i, z - cupZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural Sculptural 3D BJP Lotus (कमळ) Model:
 * - Multi-layered radiant saffron (#FF6B00) outer & inner petals arranged symmetrically
 * - Deep saffron (#B44300) structural rim & contour halo
 * - Lotus green (#138808) basal sepal ring and calyx
 * - Heritage gold (#D4A000) central seed-pod receptacle
 * - Centered precisely at (0,0,0) via THREE.Box3, zero external GLB fetch dependencies
 */
export function buildBjpLotusModel(): {
  root: THREE.Group;
  metadata: WhistleModelMetadata;
} {
  const root = new THREE.Group();
  root.name = 'BJP_Lotus_3D_Root';

  const lotusGroup = new THREE.Group();
  lotusGroup.name = 'BJP_Lotus_Assembly';

  const saffronPetalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(BJP_LOTUS_SAFFRON_HEX),
    emissive: new THREE.Color('#7C2D00'),
    emissiveIntensity: 0.14,
    metalness: 0.16,
    roughness: 0.28,
    clearcoat: 0.62,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.92
  });

  const innerPetalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F47216'),
    emissive: new THREE.Color('#8A3500'),
    emissiveIntensity: 0.16,
    metalness: 0.2,
    roughness: 0.24,
    clearcoat: 0.68,
    clearcoatRoughness: 0.18,
    envMapIntensity: 0.96
  });

  const deepSaffronTrimMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(BJP_LOTUS_DEEP_SAFFRON_HEX),
    emissive: new THREE.Color('#4A1A00'),
    emissiveIntensity: 0.14,
    metalness: 0.26,
    roughness: 0.26,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.98
  });

  const lotusGreenMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(BJP_LOTUS_GREEN_HEX),
    emissive: new THREE.Color('#063317'),
    emissiveIntensity: 0.14,
    metalness: 0.18,
    roughness: 0.3,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.9
  });

  const heritageGoldMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(BJP_LOTUS_GOLD_HEX),
    emissive: new THREE.Color('#5C4200'),
    emissiveIntensity: 0.15,
    metalness: 0.42,
    roughness: 0.24,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.0
  });

  // 1. Central upright crown petal + golden receptacle
  const receptacleGeo = new THREE.CylinderGeometry(0.32, 0.22, 0.28, 28);
  const receptacle = new THREE.Mesh(receptacleGeo, heritageGoldMat);
  receptacle.name = 'Lotus_GoldenReceptacle';
  receptacle.position.set(0, -0.34, 0);
  lotusGroup.add(receptacle);

  const centerCapGeo = new THREE.SphereGeometry(0.3, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
  centerCapGeo.scale(1, 0.42, 1);
  const centerCap = new THREE.Mesh(centerCapGeo, heritageGoldMat);
  centerCap.name = 'Lotus_ReceptacleDome';
  centerCap.position.set(0, -0.2, 0);
  lotusGroup.add(centerCap);

  // 2. Inner ring of 6 radiant saffron petals blooming steeply upward
  const innerPetalGeo = createLotusPetalGeometry(1.18, 0.34, 0.065);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const petal = new THREE.Mesh(innerPetalGeo, innerPetalMat);
    petal.name = i === 0 ? 'Lotus_MainSaffronBody' : `Lotus_InnerPetal_${i + 1}`;
    petal.position.set(0, -0.44, 0.22);
    petal.rotation.x = 0.34;
    pivot.add(petal);
    lotusGroup.add(pivot);
  }

  // 3. Outer ring of 8 sculptural saffron petals blooming outward
  const outerPetalGeo = createLotusPetalGeometry(1.34, 0.38, 0.07);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const petal = new THREE.Mesh(outerPetalGeo, saffronPetalMat);
    petal.name = `Lotus_OuterPetal_${i + 1}`;
    petal.position.set(0, -0.48, 0.34);
    petal.rotation.x = 0.72;
    pivot.add(petal);
    lotusGroup.add(pivot);
  }

  // 4. Basal lotus-green calyx sepals (8 flared green leaves supporting the bloom)
  const sepalGeo = createLotusPetalGeometry(0.92, 0.25, 0.055);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const sepal = new THREE.Mesh(sepalGeo, lotusGreenMat);
    sepal.name = `Lotus_GreenSepal_${i + 1}`;
    sepal.position.set(0, -0.56, 0.28);
    sepal.rotation.x = 1.18;
    pivot.add(sepal);
    lotusGroup.add(pivot);
  }

  // 5. Fine-line ceremonial architectural rim rings framing the blossom base
  const saffronRingGeo = new THREE.TorusGeometry(0.56, 0.032, 12, 56);
  saffronRingGeo.rotateX(Math.PI / 2);
  const saffronRing = new THREE.Mesh(saffronRingGeo, deepSaffronTrimMat);
  saffronRing.name = 'Lotus_DeepSaffronBorder';
  saffronRing.position.set(0, -0.52, 0);
  lotusGroup.add(saffronRing);

  const greenBaseRingGeo = new THREE.TorusGeometry(0.42, 0.04, 12, 48);
  greenBaseRingGeo.rotateX(Math.PI / 2);
  const greenBaseRing = new THREE.Mesh(greenBaseRingGeo, lotusGreenMat);
  greenBaseRing.name = 'Lotus_GreenBaseCollar';
  greenBaseRing.position.set(0, -0.62, 0);
  lotusGroup.add(greenBaseRing);

  // Tilt slightly forward so the lotus petals read clearly from front camera view
  lotusGroup.rotation.x = 0.28;

  // Center precisely at origin (0, 0, 0) via Box3
  lotusGroup.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(lotusGroup);
  const center = new THREE.Vector3();
  box.getCenter(center);
  lotusGroup.position.sub(center);
  root.add(lotusGroup);
  root.updateMatrixWorld(true);

  const centeredBox = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  centeredBox.getSize(size);
  const sphere = new THREE.Sphere();
  centeredBox.getBoundingSphere(sphere);

  let meshCount = 0;
  let triangleCount = 0;

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      meshCount += 1;
      const geom = obj.geometry;
      if (geom.index) {
        triangleCount += geom.index.count / 3;
      } else if (geom.attributes.position) {
        triangleCount += geom.attributes.position.count / 3;
      }
    }
  });

  return {
    root,
    metadata: {
      meshCount,
      triangleCount: Math.round(triangleCount),
      hasFrontGlobe: false,
      hasBackGlobe: false,
      hasBlueFineBorder: true,
      bodyColorHex: BJP_LOTUS_SAFFRON_HEX,
      borderColorHex: BJP_LOTUS_DEEP_SAFFRON_HEX,
      boundingBoxSize: {
        x: Number(size.x.toFixed(3)),
        y: Number(size.y.toFixed(3)),
        z: Number(size.z.toFixed(3))
      },
      boundingSphereRadius: Number(sphere.radius.toFixed(3))
    }
  };
}

/** Backward-compatible export alias so all 3D consumers seamlessly render the BJP Lotus */
export const buildBvaWhistleModel = buildBjpLotusModel;
