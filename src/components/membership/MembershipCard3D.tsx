import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  FlipHorizontal2,
  Move3d,
  Pause,
  Play,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { Lang } from '../../data/dossier/types';
import type { CardSide, MembershipCardModel } from '../../utils/membershipRules';
import { renderMembershipCardSideToCanvas } from '../../utils/membershipCardCanvas';
import {
  CARD_3D_AUTO_SPIN_SPEED_RAD_S,
  CARD_3D_BEVEL,
  CARD_3D_CORNER_RADIUS,
  CARD_3D_DEFAULT_PITCH_RAD,
  CARD_3D_DEFAULT_YAW_RAD,
  CARD_3D_DEPTH,
  CARD_3D_HEIGHT,
  CARD_3D_TEXTURE_HEIGHT,
  CARD_3D_TEXTURE_WIDTH,
  CARD_3D_WIDTH,
  applyCardDragDelta,
  clampCardPitch,
  computeCardFlipTargetYaw,
  computeCardShowcaseSpinYaw,
  getCardFacingSide
} from '../../utils/card3dRules';
import { MembershipCardPreview } from './MembershipCardPreview';

export interface MembershipCard3DProps {
  model: MembershipCardModel;
  currentLang: Lang;
  prefersReducedMotion?: boolean;
  /** Plays an immediate celebratory 360° reveal sweep when a new card is generated. */
  playRevealFlourish?: boolean;
  /** Optional compact stage height for tighter cards like Pinned Saved Card. */
  compact?: boolean;
  /** Optional callback whenever the user clicks Flip or drags across front/back. */
  onFacingSideChange?: (side: CardSide) => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function createRoundedFaceGeometry(width: number, height: number, radius: number): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geom = new THREE.ShapeGeometry(shape, 24);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + width / 2) / width;
    uvs[i * 2 + 1] = (y + height / 2) / height;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function createPlaceholderCardTexture(side: CardSide): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 323;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const headerGrad = ctx.createLinearGradient(0, 0, canvas.width, 82);
    headerGrad.addColorStop(0, '#9E3E04');
    headerGrad.addColorStop(0.5, '#D46A18');
    headerGrad.addColorStop(1, '#F28B32');
    ctx.fillStyle = headerGrad;
    ctx.fillRect(0, 0, canvas.width, 82);

    ctx.fillStyle = '#F4D391';
    ctx.fillRect(0, 81, canvas.width, 2);

    ctx.fillStyle = '#174F3B';
    ctx.fillRect(0, canvas.height - 46, canvas.width, 46);

    ctx.fillStyle = '#9A3412';
    ctx.font = '700 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      side === 'front' ? 'BJP VASAI–VIRAR CARD' : 'OFFICIAL REVERSE SIDE',
      canvas.width / 2,
      canvas.height / 2
    );
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    grad.addColorStop(0, 'rgba(38, 28, 14, 0.30)');
    grad.addColorStop(0.45, 'rgba(92, 62, 24, 0.14)');
    grad.addColorStop(0.78, 'rgba(180, 130, 56, 0.04)');
    grad.addColorStop(1, 'rgba(180, 130, 56, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createSparkleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 248, 224, 1)');
    grad.addColorStop(0.35, 'rgba(246, 198, 102, 0.72)');
    grad.addColorStop(1, 'rgba(242, 139, 50, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createHoloStripTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 160);
    grad.addColorStop(0, 'rgba(255, 220, 140, 0)');
    grad.addColorStop(0.38, 'rgba(255, 226, 152, 0.14)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.34)');
    grad.addColorStop(0.62, 'rgba(242, 139, 50, 0.12)');
    grad.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 160);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const MembershipCard3D: React.FC<MembershipCard3DProps> = ({
  model,
  currentLang,
  prefersReducedMotion = false,
  playRevealFlourish = true,
  compact = false,
  onFacingSideChange
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [texturesReady, setTexturesReady] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(!prefersReducedMotion);
  const [facingSide, setFacingSide] = useState<CardSide>('front');
  const [fallbackSide, setFallbackSide] = useState<CardSide>('front');

  const tr = useCallback(
    (en: string, mr: string, hi: string) =>
      currentLang === 'mr' ? mr : currentLang === 'hi' ? hi : en,
    [currentLang]
  );

  // Stable signature for re-rendering high-res 2D card textures only when card content changes
  const modelTextureKey = useMemo(
    () =>
      JSON.stringify([
        model.cardLanguage,
        model.isIssued,
        model.hasPersonalAccess,
        model.fullName,
        model.membershipCode,
        model.assemblyConstituency,
        model.stationTown,
        model.bloodGroup,
        model.dateOfBirthFormatted,
        model.wardNumberDisplay,
        model.address,
        model.pinCode,
        model.qrUrl,
        model.photoDataUrl ? model.photoDataUrl.slice(0, 96) + model.photoDataUrl.length : ''
      ]),
    [model]
  );

  const modelRef = useRef<MembershipCardModel>(model);
  modelRef.current = model;
  const autoRotateRef = useRef<boolean>(autoRotate);
  autoRotateRef.current = autoRotate;
  const facingSideRef = useRef<CardSide>('front');
  const onFacingSideChangeRef = useRef(onFacingSideChange);
  onFacingSideChangeRef.current = onFacingSideChange;

  // Imperative bridge into the Three.js scene loop
  const controlsApiRef = useRef<{
    flip180: () => void;
    spin360: () => void;
    resetView: () => void;
    syncTextures: (nextModel: MembershipCardModel) => Promise<void>;
    requestRender: () => void;
  } | null>(null);

  // Main Three.js Scene Lifecycle
  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    // Detect software WebGL (SwiftShader / llvmpipe) to pace renders cleanly
    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.25 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D BJP Vasai-Virar Membership Card');
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio metallic environment map via PMREMGenerator
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const width = host.clientWidth || 520;
    const height = host.clientHeight || 380;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    const updateCameraDistance = (w: number, h: number) => {
      const aspect = Math.max(0.65, w / Math.max(1, h));
      camera.aspect = aspect;
      const halfVFovTan = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      // Guarantee full 360° rotation clearance (including bevels, plinth ring, and hover bob) on every screen width
      const requiredHalfHeight = 1.66;
      const requiredHalfWidth = 2.22;
      const distForHeight = requiredHalfHeight / halfVFovTan;
      const distForWidth = requiredHalfWidth / (halfVFovTan * aspect);
      const fitZ = Math.max(distForHeight, distForWidth) * 1.06;
      camera.position.set(0, 0.14, fitZ);
      camera.lookAt(0, -0.06, 0);
      camera.updateProjectionMatrix();
    };
    updateCameraDistance(width, height);
    renderer.setSize(width, height, false);

    // Balanced dual-sided studio lighting: keeps printed card artwork crisp & high-contrast
    // while RoomEnvironment makes the beveled gold metallic edges gleam richly
    const hemiLight = new THREE.HemisphereLight('#FFFDF8', '#E5D3B3', 0.54);
    scene.add(hemiLight);

    const frontKey = new THREE.DirectionalLight('#FFF7EA', 0.84);
    frontKey.position.set(4.5, 4.6, 6.2);
    scene.add(frontKey);

    const frontFill = new THREE.DirectionalLight('#EEF6FF', 0.36);
    frontFill.position.set(-5.2, 2.2, 4.6);
    scene.add(frontFill);

    const backKey = new THREE.DirectionalLight('#FFF6E6', 0.82);
    backKey.position.set(-4.2, 4.0, -6.2);
    scene.add(backKey);

    const backRim = new THREE.DirectionalLight('#FFD99E', 0.42);
    backRim.position.set(4.8, 1.8, -4.4);
    scene.add(backRim);

    // Root stage group for gentle vertical floating
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Card assembly pivot (rotates 360° smoothly on Y and tilts cleanly on X)
    const cardPivot = new THREE.Group();
    stageGroup.add(cardPivot);

    const W = CARD_3D_WIDTH;
    const H = CARD_3D_HEIGHT;
    const D = CARD_3D_DEPTH;
    const B = CARD_3D_BEVEL;
    const R = CARD_3D_CORNER_RADIUS;
    const halfTotalZ = D / 2 + B;

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];
    const disposableTextures: THREE.Texture[] = [];

    // 1. Sculpted Beveled Metallic Card Core
    const coreShape = createRoundedRectShape(W, H, R);
    const coreGeom = new THREE.ExtrudeGeometry(coreShape, {
      depth: D,
      bevelEnabled: true,
      bevelThickness: B,
      bevelSize: B,
      bevelSegments: 5,
      curveSegments: 24
    });
    coreGeom.translate(0, 0, -D / 2);
    disposableGeometries.push(coreGeom);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: '#CFA450',
      metalness: 0.92,
      roughness: 0.19,
      clearcoat: 0.94,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.8
    });
    disposableMaterials.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeom, coreMat);
    cardPivot.add(coreMesh);

    // 2. Gleaming Inlaid Champagne-Gold Perimeter Rim Frame (Front & Back)
    const bezelOuter = createRoundedRectShape(W + 0.014, H + 0.014, R + 0.014);
    const bezelHole = createRoundedRectShape(W - 0.056, H - 0.056, R - 0.028);
    bezelOuter.holes.push(bezelHole);
    const bezelGeom = new THREE.ExtrudeGeometry(bezelOuter, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 3,
      curveSegments: 24
    });
    disposableGeometries.push(bezelGeom);

    const bezelMat = new THREE.MeshPhysicalMaterial({
      color: '#ECC973',
      metalness: 0.95,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 2.05
    });
    disposableMaterials.push(bezelMat);

    const frontBezel = new THREE.Mesh(bezelGeom, bezelMat);
    frontBezel.position.z = halfTotalZ - 0.009;
    cardPivot.add(frontBezel);

    const backBezel = new THREE.Mesh(bezelGeom, bezelMat);
    backBezel.rotation.y = Math.PI;
    backBezel.position.z = -(halfTotalZ - 0.009);
    cardPivot.add(backBezel);

    // 3. Bespoke Saffron & Forest-Emerald Metallic Flank Trim Bands (visible when spinning edge-on)
    const flankStripeGeom = new THREE.BoxGeometry(0.008, H * 0.64, D * 0.34);
    disposableGeometries.push(flankStripeGeom);

    const saffronFlankMat = new THREE.MeshPhysicalMaterial({
      color: '#F28B32',
      metalness: 0.65,
      roughness: 0.24,
      clearcoat: 0.85,
      emissive: '#B84A06',
      emissiveIntensity: 0.18
    });
    const emeraldFlankMat = new THREE.MeshPhysicalMaterial({
      color: '#174F3B',
      metalness: 0.65,
      roughness: 0.24,
      clearcoat: 0.85,
      emissive: '#0B2F22',
      emissiveIntensity: 0.14
    });
    disposableMaterials.push(saffronFlankMat, emeraldFlankMat);

    const rightSaffronStrip = new THREE.Mesh(flankStripeGeom, saffronFlankMat);
    rightSaffronStrip.position.set(W / 2 + B + 0.001, 0, D * 0.18);
    cardPivot.add(rightSaffronStrip);

    const rightEmeraldStrip = new THREE.Mesh(flankStripeGeom, emeraldFlankMat);
    rightEmeraldStrip.position.set(W / 2 + B + 0.001, 0, -D * 0.18);
    cardPivot.add(rightEmeraldStrip);

    const leftSaffronStrip = new THREE.Mesh(flankStripeGeom, saffronFlankMat);
    leftSaffronStrip.position.set(-(W / 2 + B + 0.001), 0, D * 0.18);
    cardPivot.add(leftSaffronStrip);

    const leftEmeraldStrip = new THREE.Mesh(flankStripeGeom, emeraldFlankMat);
    leftEmeraldStrip.position.set(-(W / 2 + B + 0.001), 0, -D * 0.18);
    cardPivot.add(leftEmeraldStrip);

    // 4. High-Resolution Front & Back Laminated Card Face Planes
    const faceW = W - 0.022;
    const faceH = H - 0.022;
    const faceR = R - 0.015;
    const faceGeom = createRoundedFaceGeometry(faceW, faceH, faceR);
    disposableGeometries.push(faceGeom);

    let activeFrontTex = createPlaceholderCardTexture('front');
    let activeBackTex = createPlaceholderCardTexture('back');
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    activeFrontTex.anisotropy = maxAniso;
    activeBackTex.anisotropy = maxAniso;

    const frontFaceMat = new THREE.MeshPhysicalMaterial({
      map: activeFrontTex,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.5,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.24
    });
    const backFaceMat = new THREE.MeshPhysicalMaterial({
      map: activeBackTex,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.5,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.24
    });
    disposableMaterials.push(frontFaceMat, backFaceMat);

    const frontFaceMesh = new THREE.Mesh(faceGeom, frontFaceMat);
    frontFaceMesh.position.z = halfTotalZ + 0.003;
    cardPivot.add(frontFaceMesh);

    const backFaceMesh = new THREE.Mesh(faceGeom, backFaceMat);
    backFaceMesh.rotation.y = Math.PI;
    backFaceMesh.position.z = -(halfTotalZ + 0.003);
    cardPivot.add(backFaceMesh);

    // 5. Delicate Iridescent Holographic Gloss Sheen Overlay (catches subtle specular highlight without washing out print)
    const holoTex = createHoloStripTexture();
    disposableTextures.push(holoTex);
    const holoMat = new THREE.MeshPhysicalMaterial({
      map: holoTex,
      transparent: true,
      opacity: 0.08,
      roughness: 0.14,
      metalness: 0.2,
      iridescence: 0.85,
      iridescenceIOR: 1.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    disposableMaterials.push(holoMat);

    const frontHolo = new THREE.Mesh(faceGeom, holoMat);
    frontHolo.position.z = halfTotalZ + 0.0055;
    cardPivot.add(frontHolo);

    const backHolo = new THREE.Mesh(faceGeom, holoMat);
    backHolo.rotation.y = Math.PI;
    backHolo.position.z = -(halfTotalZ + 0.0055);
    cardPivot.add(backHolo);

    // 6. Floating Champagne-Gold Architectural Plinth Rings & Contact Shadow (Lotus3D aesthetic)
    const plinthGroup = new THREE.Group();
    plinthGroup.position.set(0, -1.46, 0);
    scene.add(plinthGroup);

    const outerRingGeom = new THREE.TorusGeometry(1.48, 0.014, 16, 84);
    const outerRingMat = new THREE.MeshPhysicalMaterial({
      color: '#D9B160',
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.85,
      envMapIntensity: 1.35
    });
    const outerRing = new THREE.Mesh(outerRingGeom, outerRingMat);
    outerRing.rotation.x = Math.PI / 2;
    plinthGroup.add(outerRing);

    const innerRingGeom = new THREE.TorusGeometry(1.18, 0.007, 12, 72);
    const innerRingMat = new THREE.MeshPhysicalMaterial({
      color: '#174F3B',
      metalness: 0.72,
      roughness: 0.26,
      envMapIntensity: 1.0
    });
    const innerRing = new THREE.Mesh(innerRingGeom, innerRingMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = -0.01;
    plinthGroup.add(innerRing);

    const shadowTex = createRadialShadowTexture();
    const shadowGeom = new THREE.PlaneGeometry(4.2, 2.35);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false
    });
    const shadowPlane = new THREE.Mesh(shadowGeom, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.015;
    plinthGroup.add(shadowPlane);

    disposableGeometries.push(outerRingGeom, innerRingGeom, shadowGeom);
    disposableMaterials.push(outerRingMat, innerRingMat, shadowMat);
    disposableTextures.push(shadowTex);

    // 7. Subtle Warm Golden Shimmer Dust Motes orbiting around the card
    const particleCount = 36;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleAngles = new Float32Array(particleCount);
    const particleRadii = new Float32Array(particleCount);
    const particleHeights = new Float32Array(particleCount);
    const particleSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + (i % 5) * 0.21;
      const radius = 1.9 + ((i * 37) % 100) / 100 * 1.15;
      const y = -1.05 + ((i * 53) % 100) / 100 * 2.15;
      particleAngles[i] = angle;
      particleRadii[i] = radius;
      particleHeights[i] = y;
      particleSpeeds[i] = 0.14 + ((i * 19) % 100) / 100 * 0.2;
      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = y;
      particlePositions[i * 3 + 2] = Math.sin(angle) * radius * 0.55;
    }
    const sparkleGeom = new THREE.BufferGeometry();
    sparkleGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const sparkleTex = createSparkleTexture();
    const sparkleMat = new THREE.PointsMaterial({
      map: sparkleTex,
      size: 0.13,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: '#F6C667'
    });
    const sparkles = new THREE.Points(sparkleGeom, sparkleMat);
    scene.add(sparkles);
    disposableGeometries.push(sparkleGeom);
    disposableMaterials.push(sparkleMat);
    disposableTextures.push(sparkleTex);

    // Kinematics & Interaction State
    let currentYaw = playRevealFlourish && !isSoftwareGl ? -Math.PI * 1.25 : CARD_3D_DEFAULT_YAW_RAD;
    let targetYaw = CARD_3D_DEFAULT_YAW_RAD;
    let currentPitch = CARD_3D_DEFAULT_PITCH_RAD;
    let targetPitch = CARD_3D_DEFAULT_PITCH_RAD;
    let isDragging = false;
    let isHovering = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let velocityYaw = 0;
    let pauseAutoUntil = 0;
    let flourishBoost = playRevealFlourish ? 1.0 : 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let rafId = 0;
    let disposed = false;

    const syncFacingSideState = (yaw: number) => {
      const nextSide = getCardFacingSide(yaw);
      if (nextSide !== facingSideRef.current) {
        facingSideRef.current = nextSide;
        setFacingSide(nextSide);
        onFacingSideChangeRef.current?.(nextSide);
      }
    };

    const renderFrame = (dt: number) => {
      elapsed += dt;

      if (!isDragging) {
        // Apply residual pointer inertia smoothly
        if (Math.abs(velocityYaw) > 0.0004) {
          targetYaw += velocityYaw * dt * 60;
          velocityYaw *= Math.pow(0.88, dt * 60);
        }

        // Smooth continuous 360° automatic rotation (like Lotus3D)
        if (autoRotateRef.current && !isSoftwareGl && performance.now() >= pauseAutoUntil) {
          const speedScale = isHovering ? 0.34 : 1.0;
          targetYaw += CARD_3D_AUTO_SPIN_SPEED_RAD_S * speedScale * dt;
        }
      }

      const dampFactor = isSoftwareGl ? 1 : 1 - Math.exp(-7.5 * dt);
      currentYaw += (targetYaw - currentYaw) * dampFactor;
      currentPitch += (targetPitch - currentPitch) * dampFactor;

      cardPivot.rotation.y = currentYaw;
      cardPivot.rotation.x = currentPitch;

      // Gentle breathing hover float + subtle scale flourish
      const floatY = isSoftwareGl ? 0.02 : Math.sin(elapsed * 1.55) * 0.055;
      stageGroup.position.y = floatY;

      if (flourishBoost > 0.001) {
        flourishBoost = Math.max(0, flourishBoost - dt * 0.85);
      }
      const scaleVal = 1 + Math.sin(flourishBoost * Math.PI) * 0.035;
      cardPivot.scale.setScalar(scaleVal);

      // Subtle architectural plinth motion & contact shadow breathing
      outerRing.rotation.z = -elapsed * 0.22;
      innerRing.rotation.z = elapsed * 0.3;
      const shadowScale = 1 - floatY * 0.65;
      shadowPlane.scale.set(shadowScale, shadowScale, 1);
      shadowMat.opacity = 0.68 - floatY * 0.9;

      // Update floating champagne sparkles
      sparkleMat.opacity = 0.42 + flourishBoost * 0.45;
      const posAttr = sparkleGeom.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const a = particleAngles[i] + elapsed * particleSpeeds[i];
        const r = particleRadii[i];
        posAttr.setXYZ(
          i,
          Math.cos(a) * r,
          particleHeights[i] + Math.sin(elapsed * 0.9 + i) * 0.09,
          Math.sin(a) * r * 0.52
        );
      }
      posAttr.needsUpdate = true;

      // Subtle holographic shimmer sweep across front & back without washing out print contrast
      holoMat.opacity = 0.04 + Math.abs(Math.sin(currentYaw * 1.5)) * 0.08 + flourishBoost * 0.06;

      syncFacingSideState(currentYaw);
      renderer.render(scene, camera);
    };

    const requestSoftwareRender = () => {
      if (disposed) return;
      renderFrame(0.016);
    };

    // Pointer / Touch 360° Manual Drag Handlers
    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      velocityYaw = 0;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      dom.setPointerCapture(e.pointerId);
      dom.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      const next = applyCardDragDelta(targetYaw, targetPitch, dx, dy);
      velocityYaw = (next.yaw - targetYaw) * 0.55;
      targetYaw = next.yaw;
      targetPitch = next.pitch;
      if (isSoftwareGl) {
        currentYaw = targetYaw;
        currentPitch = targetPitch;
        requestSoftwareRender();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      pauseAutoUntil = performance.now() + 1400;
      try {
        dom.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
      dom.style.cursor = 'grab';
    };

    const onPointerEnter = () => {
      isHovering = true;
    };
    const onPointerLeave = () => {
      isHovering = false;
    };

    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('pointerenter', onPointerEnter);
    dom.addEventListener('pointerleave', onPointerLeave);

    // ResizeObserver for crisp responsive desktop & mobile framing
    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      const rw = Math.round(rect.width);
      const rh = Math.round(rect.height);
      renderer.setSize(rw, rh, false);
      updateCameraDistance(rw, rh);
      if (isSoftwareGl) {
        requestSoftwareRender();
      }
    });
    resizeObserver.observe(host);

    // Async real card canvas texture generation & hot-swap
    let textureGenToken = 0;
    const syncTextures = async (nextModel: MembershipCardModel) => {
      const token = ++textureGenToken;
      try {
        const [frontCanvas, backCanvas] = await Promise.all([
          renderMembershipCardSideToCanvas(nextModel, 'front', {
            width: CARD_3D_TEXTURE_WIDTH,
            height: CARD_3D_TEXTURE_HEIGHT
          }),
          renderMembershipCardSideToCanvas(nextModel, 'back', {
            width: CARD_3D_TEXTURE_WIDTH,
            height: CARD_3D_TEXTURE_HEIGHT
          })
        ]);

        if (disposed || token !== textureGenToken) return;

        const nextFrontTex = new THREE.CanvasTexture(frontCanvas);
        nextFrontTex.colorSpace = THREE.SRGBColorSpace;
        nextFrontTex.anisotropy = maxAniso;
        nextFrontTex.needsUpdate = true;

        const nextBackTex = new THREE.CanvasTexture(backCanvas);
        nextBackTex.colorSpace = THREE.SRGBColorSpace;
        nextBackTex.anisotropy = maxAniso;
        nextBackTex.needsUpdate = true;

        const oldFront = activeFrontTex;
        const oldBack = activeBackTex;
        activeFrontTex = nextFrontTex;
        activeBackTex = nextBackTex;

        frontFaceMat.map = nextFrontTex;
        frontFaceMat.needsUpdate = true;
        backFaceMat.map = nextBackTex;
        backFaceMat.needsUpdate = true;

        oldFront.dispose();
        oldBack.dispose();
        setTexturesReady(true);

        if (isSoftwareGl) {
          requestSoftwareRender();
        }
      } catch {
        // Keep existing texture gracefully if canvas draw fails
      }
    };

    controlsApiRef.current = {
      flip180: () => {
        targetYaw = computeCardFlipTargetYaw(targetYaw);
        pauseAutoUntil = performance.now() + 2400;
        flourishBoost = 0.55;
        if (isSoftwareGl) {
          currentYaw = targetYaw;
          requestSoftwareRender();
        }
      },
      spin360: () => {
        targetYaw = computeCardShowcaseSpinYaw(targetYaw);
        targetPitch = clampCardPitch(CARD_3D_DEFAULT_PITCH_RAD);
        pauseAutoUntil = performance.now() + 1800;
        flourishBoost = 1.0;
        if (isSoftwareGl) {
          currentYaw = targetYaw;
          currentPitch = targetPitch;
          requestSoftwareRender();
        }
      },
      resetView: () => {
        targetYaw = CARD_3D_DEFAULT_YAW_RAD;
        targetPitch = CARD_3D_DEFAULT_PITCH_RAD;
        velocityYaw = 0;
        pauseAutoUntil = performance.now() + 1800;
        if (isSoftwareGl) {
          currentYaw = targetYaw;
          currentPitch = targetPitch;
          requestSoftwareRender();
        }
      },
      syncTextures,
      requestRender: () => {
        if (isSoftwareGl) requestSoftwareRender();
      }
    };

    // Kick off initial texture render immediately
    void syncTextures(modelRef.current);

    if (isSoftwareGl) {
      // On SwiftShader / headless environments, render deterministically on demand
      renderFrame(0.016);
    } else {
      const tick = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        renderFrame(dt);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      controlsApiRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('pointerenter', onPointerEnter);
      dom.removeEventListener('pointerleave', onPointerLeave);

      activeFrontTex.dispose();
      activeBackTex.dispose();
      disposableTextures.forEach((t) => t.dispose());
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [prefersReducedMotion, playRevealFlourish]);

  // Hot-update 3D textures cleanly when the user switches card language (EN / मराठी / हिन्दी) or record details
  useEffect(() => {
    if (!controlsApiRef.current) return;
    void controlsApiRef.current.syncTextures(model);
  }, [modelTextureKey, model]);

  // Accessible fallback when WebGL is unavailable or user prefers reduced motion
  if (webglUnavailable || prefersReducedMotion) {
    return (
      <div
        data-testid="membership-card-3d-fallback"
        className="rounded-2xl border border-[#E5D3B3] bg-gradient-to-b from-[#FFFDF9] to-[#F5EFE3] p-4 space-y-3"
      >
        <MembershipCardPreview
          model={model}
          activeSide={fallbackSide}
          prefersReducedMotion={true}
        />
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setFallbackSide((s) => (s === 'front' ? 'back' : 'front'))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DFC9A4] bg-white text-xs font-bold text-[#171D1A] cursor-pointer"
          >
            <FlipHorizontal2 className="w-3.5 h-3.5 text-[#D46A18]" />
            <span>
              {fallbackSide === 'front'
                ? tr('Flip to Back Side', 'मागील बाजू पहा', 'पीछे का भाग देखें')
                : tr('Flip to Front Side', 'पुढील बाजू पहा', 'सामने का भाग देखें')}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="membership-card-3d-stage"
      data-facing-side={facingSide}
      data-auto-rotate={autoRotate ? 'on' : 'off'}
      data-textures-ready={texturesReady ? 'true' : 'false'}
      className="rounded-2xl border border-[#E2CFAF] bg-gradient-to-b from-[#FFFDF9] via-[#FAF4E8] to-[#F2E7D3] shadow-[0_18px_46px_-22px_rgba(23,29,26,0.28)] overflow-hidden"
    >
      {/* Top Micro Studio Caption Bar (outside the WebGL viewport — zero overlap on the 3D card) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 border-b border-[#E8DAC2] bg-[#FFFDF8]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#FFF2E0] text-[#B8570E] border border-[#F0D3A8] shrink-0">
            <Move3d className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span className="text-[11px] sm:text-xs font-extrabold tracking-wide text-[#171D1A] truncate">
            {tr(
              '3D Interactive Metallic Card · 360° Spin',
              '३D संवादात्मक ओळखपत्र · ३६०° फिरवा',
              '3D इंटरैक्टिव कार्ड · 360° घुमाएँ'
            )}
          </span>
        </div>

        <span
          data-testid="card-3d-facing-indicator"
          className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-md border ${
            facingSide === 'front'
              ? 'bg-[#FFF5E8] text-[#9A3412] border-[#F0CFA0]'
              : 'bg-[#ECF6F1] text-[#174F3B] border-[#B6DEC9]'
          }`}
        >
          {facingSide === 'front'
            ? tr('Showing Front', 'पुढील बाजू', 'सामने का भाग')
            : tr('Showing Back', 'मागील बाजू', 'पीछे का भाग')}
        </span>
      </div>

      {/* Dedicated WebGL Canvas Stage (zero overlays or backdrop-filter over canvas) */}
      <div className="relative w-full">
        <div
          ref={hostRef}
          data-testid="membership-card-3d-canvas-host"
          className={`w-full select-none ${
            compact
              ? 'h-[260px] sm:h-[300px]'
              : 'h-[290px] sm:h-[360px] lg:h-[395px]'
          }`}
        />
      </div>

      {/* Compact Studio Controls Dock below the WebGL canvas */}
      <div className="px-3 sm:px-4 py-2.5 border-t border-[#E6D6BC] bg-[#FFFDF9] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            data-testid="card-3d-auto-toggle"
            aria-pressed={autoRotate}
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
              autoRotate
                ? 'bg-[#EA580C] text-white hover:bg-[#C2410C]'
                : 'bg-[#F5EFE4] text-[#3F3A34] hover:bg-[#ECE3D3] border border-[#DECBB0]'
            }`}
          >
            {autoRotate ? (
              <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {autoRotate
                ? tr('Auto 360° On', 'स्वयं ३६०° सुरू', 'ऑटो 360° चालू')
                : tr('Auto 360° Off', 'स्वयं ३६०° बंद', 'ऑटो 360° बंद')}
            </span>
          </button>

          <button
            type="button"
            data-testid="card-3d-flip-btn"
            onClick={() => controlsApiRef.current?.flip180()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border border-[#DFC9A4] bg-white hover:bg-[#FFF6E9] text-[#171D1A] text-xs font-extrabold transition-colors cursor-pointer"
          >
            <FlipHorizontal2 className="w-3.5 h-3.5 text-[#174F3B] shrink-0" aria-hidden="true" />
            <span>{tr('Flip 180°', '१८०° पलटा', '180° पलटें')}</span>
          </button>

          <button
            type="button"
            data-testid="card-3d-spin-btn"
            onClick={() => controlsApiRef.current?.spin360()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border border-[#DFC9A4] bg-white hover:bg-[#FFF6E9] text-[#9A3412] text-xs font-extrabold transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#EA580C] shrink-0" aria-hidden="true" />
            <span>{tr('360° Spin', '३६०° फिरवा', '360° स्पिन')}</span>
          </button>

          <button
            type="button"
            data-testid="card-3d-reset-btn"
            onClick={() => controlsApiRef.current?.resetView()}
            aria-label={tr('Reset 3D view', '३D दृश्य रीसेट करा', '3D दृश्य रीसेट करें')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl border border-[#DFC9A4] bg-white hover:bg-[#F5EFE4] text-[#4D5752] text-xs font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{tr('Reset', 'रीसेट', 'रीसेट')}</span>
          </button>
        </div>

        <span className="text-[11px] font-semibold text-[#665947]">
          {tr(
            'Drag to rotate 360° manually',
            'बोटाने किंवा माऊसने ३६०° फिरवा',
            'मैन्युअली 360° घुमाने के लिए ड्रैग करें'
          )}
        </span>
      </div>
    </div>
  );
};
