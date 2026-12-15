import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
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
  CARD_3D_WIDTH,
  applyCardDragDelta,
  clampCardPitch,
  computeCardFlipTargetYaw,
  computeCardShowcaseSpinYaw,
  getCardFacingSide,
  resolveCard3DPixelRatio,
  resolveCard3DTextureDimensions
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
  const geom = new THREE.ShapeGeometry(shape, 28);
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

/**
 * Builds a high-contrast physical product-photography studio softbox rig for PMREM baking.
 * Unlike a uniformly bright room box, dark walls + bright angled softboxes produce crisp,
 * lifelike brushed-gold specular flashes and realistic glossy laminate reflections.
 */
function buildStudioSoftboxEnv(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#7C5528');

  const envDisposables: Array<{ dispose: () => void }> = [];

  const addLightPanel = (
    w: number,
    h: number,
    colorHex: string,
    intensity: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const geom = new THREE.PlaneGeometry(w, h);
    const color = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
    envDisposables.push(geom, mat);
  };

  // Overhead crisp white strip softbox (gives smooth glossy reflection sweep across laminated PVC)
  addLightPanel(12, 3.6, '#FFFFFF', 4.8, [0, 7.5, 2.2]);
  // Front-left warm cream key softbox
  addLightPanel(7.5, 6.0, '#FFF6E8', 4.4, [-7.8, 3.2, 6.4]);
  // Front-right golden champagne kicker (makes brushed gold bevel gleam brightly)
  addLightPanel(5.5, 6.8, '#FFE5B4', 4.2, [7.6, 2.2, 5.8]);
  // Rear-left warm softbox (lights back face & reverse bezel equally well)
  addLightPanel(7.5, 6.0, '#FFF6E8', 4.4, [7.4, 3.0, -6.5]);
  // Rear-right bright ivory rim accent
  addLightPanel(5.6, 6.2, '#FFF2DD', 3.8, [-7.2, 2.4, -5.8]);
  // Warm light-saffron studio floor bounce matching the bright blurred orange backdrop
  addLightPanel(12, 12, '#F2B878', 2.2, [0, -6.5, 0]);

  const target = pmrem.fromScene(envScene, 0.032);
  envDisposables.forEach((d) => d.dispose());
  pmrem.dispose();
  return target;
}

/**
 * Generates procedural fine brushed-metal grain maps so the beveled 22K gold rim & core
 * shimmer like CNC-machined brushed metal rather than flat yellow plastic.
 */
function createBrushedMetalMaps(): {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 256;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  if (rCtx && bCtx) {
    rCtx.fillStyle = '#3A3A3A';
    rCtx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    // Deterministic fine brushed horizontal micro-grooves
    for (let y = 0; y < h; y++) {
      const wave = Math.sin(y * 0.73) * 0.5 + Math.cos(y * 1.91) * 0.5;
      const rVal = Math.round(48 + wave * 24 + ((y * 37) % 19));
      const bVal = Math.round(112 + wave * 28 + ((y * 53) % 22));
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(0, y, w, 1);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(0, y, w, 1);
    }
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);
  roughnessMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.needsUpdate = true;

  return { roughnessMap, bumpMap };
}

/**
 * Adds a delicate physical recessed-edge shadow directly in-place on the 4K rendered card canvas
 * without double-resampling or CSS canvas filters, keeping typography and QR modules pixel-sharp.
 */
function finishCardFaceCanvasFor3D(sourceCanvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = sourceCanvas.getContext('2d');
  if (!ctx) return sourceCanvas;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const edge = Math.round(w * 0.01);

  const topGrad = ctx.createLinearGradient(0, 0, 0, edge);
  topGrad.addColorStop(0, 'rgba(20, 14, 6, 0.22)');
  topGrad.addColorStop(1, 'rgba(20, 14, 6, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, edge);

  const botGrad = ctx.createLinearGradient(0, h - edge, 0, h);
  botGrad.addColorStop(0, 'rgba(20, 14, 6, 0)');
  botGrad.addColorStop(1, 'rgba(20, 14, 6, 0.22)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h - edge, w, edge);

  const leftGrad = ctx.createLinearGradient(0, 0, edge, 0);
  leftGrad.addColorStop(0, 'rgba(20, 14, 6, 0.18)');
  leftGrad.addColorStop(1, 'rgba(20, 14, 6, 0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, edge, h);

  const rightGrad = ctx.createLinearGradient(w - edge, 0, w, 0);
  rightGrad.addColorStop(0, 'rgba(20, 14, 6, 0)');
  rightGrad.addColorStop(1, 'rgba(20, 14, 6, 0.18)');
  ctx.fillStyle = rightGrad;
  ctx.fillRect(w - edge, 0, edge, h);

  ctx.restore();
  return sourceCanvas;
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
    headerGrad.addColorStop(0, '#B44300');
    headerGrad.addColorStop(0.5, '#EA580C');
    headerGrad.addColorStop(1, '#FF801A');
    ctx.fillStyle = headerGrad;
    ctx.fillRect(0, 0, canvas.width, 82);

    ctx.fillStyle = '#F4D391';
    ctx.fillRect(0, 81, canvas.width, 2.5);

    ctx.fillStyle = '#12593E';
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

function createStudioFloorGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, 'rgba(116, 52, 12, 0.30)');
    grad.addColorStop(0.38, 'rgba(148, 70, 18, 0.16)');
    grad.addColorStop(0.7, 'rgba(232, 119, 34, 0.06)');
    grad.addColorStop(1, 'rgba(232, 119, 34, 0)');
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
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, 'rgba(232, 119, 34, 0.95)');
    grad.addColorStop(0.38, 'rgba(255, 153, 51, 0.65)');
    grad.addColorStop(0.72, 'rgba(255, 184, 102, 0.22)');
    grad.addColorStop(1, 'rgba(255, 184, 102, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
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
  const [textureTier, setTextureTier] = useState<'4k' | '2k'>('4k');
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
  const modelTextureKeyRef = useRef<string>(modelTextureKey);
  modelTextureKeyRef.current = modelTextureKey;
  const autoRotateRef = useRef<boolean>(autoRotate);
  autoRotateRef.current = autoRotate;
  const facingSideRef = useRef<CardSide>('front');
  const onFacingSideChangeRef = useRef(onFacingSideChange);
  onFacingSideChangeRef.current = onFacingSideChange;

  const controlsApiRef = useRef<{
    flip180: () => void;
    spin360: () => void;
    resetView: () => void;
    syncTextures: (nextModel: MembershipCardModel) => Promise<void>;
    requestRender: () => void;
  } | null>(null);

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

    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);

    const maxTexSize = renderer.capabilities.maxTextureSize || 2048;
    const textureSpec = resolveCard3DTextureDimensions(maxTexSize, isSoftwareGl);
    setTextureTier(textureSpec.tier);

    // Native up to 3x Retina DPR on real GPUs so mobile & desktop 4K text and QR stay razor-sharp
    renderer.setPixelRatio(resolveCard3DPixelRatio(window.devicePixelRatio || 1, isSoftwareGl));
    // Khronos PBR Neutral tone mapping preserves vibrant true-to-life saffron, ivory, and emerald pigments
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D BJP Vasai-Virar Membership Card');
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Custom high-contrast photography studio softbox environment map
    const envTarget = buildStudioSoftboxEnv(renderer);
    scene.environment = envTarget.texture;

    const width = host.clientWidth || 520;
    const height = host.clientHeight || 380;
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 40);
    const updateCameraDistance = (w: number, h: number) => {
      const aspect = Math.max(0.65, w / Math.max(1, h));
      camera.aspect = aspect;
      const halfVFovTan = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const requiredHalfHeight = 1.54;
      const requiredHalfWidth = 1.88;
      const distForHeight = requiredHalfHeight / halfVFovTan;
      const distForWidth = requiredHalfWidth / (halfVFovTan * aspect);
      const fitZ = Math.max(distForHeight, distForWidth) * 1.05;
      camera.position.set(0, 0.12, fitZ);
      camera.lookAt(0, -0.05, 0);
      camera.updateProjectionMatrix();
    };
    updateCameraDistance(width, height);
    renderer.setSize(width, height, false);

    // Crisp studio lighting rig: vivid printed ink clarity + warm saffron floor bounce
    const ambientFill = new THREE.HemisphereLight('#FFFFFF', '#E9B47C', 0.94);
    scene.add(ambientFill);

    const frontKey = new THREE.DirectionalLight('#FFFDF9', 1.55);
    frontKey.position.set(3.8, 4.4, 6.8);
    scene.add(frontKey);

    const frontFill = new THREE.DirectionalLight('#F5FAFF', 0.65);
    frontFill.position.set(-5.0, 1.8, 5.0);
    scene.add(frontFill);

    const backKey = new THREE.DirectionalLight('#FFFDF9', 1.52);
    backKey.position.set(-3.8, 4.2, -6.8);
    scene.add(backKey);

    const backFill = new THREE.DirectionalLight('#FFF1D6', 0.68);
    backFill.position.set(5.0, 1.8, -5.0);
    scene.add(backFill);

    // Subtle warm golden overhead rim spot for crisp 3D depth on the metallic bevels
    const topRim = new THREE.DirectionalLight('#FFD98C', 0.9);
    topRim.position.set(0.4, 6.2, 0.5);
    scene.add(topRim);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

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

    const { roughnessMap: brushedRoughMap, bumpMap: brushedBumpMap } = createBrushedMetalMaps();
    disposableTextures.push(brushedRoughMap, brushedBumpMap);

    // 1. Sculpted CNC-Beveled 22K Brushed Gold Metallic Core
    const coreShape = createRoundedRectShape(W, H, R);
    const coreGeom = new THREE.ExtrudeGeometry(coreShape, {
      depth: D,
      bevelEnabled: true,
      bevelThickness: B,
      bevelSize: B,
      bevelSegments: 6,
      curveSegments: 28
    });
    coreGeom.translate(0, 0, -D / 2);
    disposableGeometries.push(coreGeom);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: '#E7B952',
      metalness: 0.94,
      roughness: 0.24,
      roughnessMap: brushedRoughMap,
      bumpMap: brushedBumpMap,
      bumpScale: 0.0035,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.45
    });
    disposableMaterials.push(coreMat);
    const coreMesh = new THREE.Mesh(coreGeom, coreMat);
    cardPivot.add(coreMesh);

    // 2. Gleaming Polished Champagne-Gold Raised Perimeter Chamfer Bezel (Front & Back)
    const bezelOuter = createRoundedRectShape(W + 0.015, H + 0.015, R + 0.015);
    const bezelHole = createRoundedRectShape(W - 0.052, H - 0.052, R - 0.026);
    bezelOuter.holes.push(bezelHole);
    const bezelGeom = new THREE.ExtrudeGeometry(bezelOuter, {
      depth: 0.013,
      bevelEnabled: true,
      bevelThickness: 0.0055,
      bevelSize: 0.0055,
      bevelSegments: 4,
      curveSegments: 28
    });
    disposableGeometries.push(bezelGeom);

    const bezelMat = new THREE.MeshPhysicalMaterial({
      color: '#F7D884',
      metalness: 0.97,
      roughness: 0.14,
      roughnessMap: brushedRoughMap,
      bumpMap: brushedBumpMap,
      bumpScale: 0.002,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.7
    });
    disposableMaterials.push(bezelMat);

    const frontBezel = new THREE.Mesh(bezelGeom, bezelMat);
    frontBezel.position.z = halfTotalZ - 0.009;
    cardPivot.add(frontBezel);

    const backBezel = new THREE.Mesh(bezelGeom, bezelMat);
    backBezel.rotation.y = Math.PI;
    backBezel.position.z = -(halfTotalZ - 0.009);
    cardPivot.add(backBezel);

    // 3. Vibrant Enamel Saffron & Forest-Emerald Side Flank Inlay Strips (visible during 360° spin)
    const flankStripeGeom = new THREE.BoxGeometry(0.01, H * 0.66, D * 0.34);
    disposableGeometries.push(flankStripeGeom);

    const saffronFlankMat = new THREE.MeshPhysicalMaterial({
      color: '#FF7014',
      metalness: 0.45,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      emissive: '#B84200',
      emissiveIntensity: 0.25
    });
    const emeraldFlankMat = new THREE.MeshPhysicalMaterial({
      color: '#167A50',
      metalness: 0.45,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      emissive: '#083823',
      emissiveIntensity: 0.22
    });
    disposableMaterials.push(saffronFlankMat, emeraldFlankMat);

    const rightSaffronStrip = new THREE.Mesh(flankStripeGeom, saffronFlankMat);
    rightSaffronStrip.position.set(W / 2 + B + 0.001, 0, D * 0.19);
    cardPivot.add(rightSaffronStrip);

    const rightEmeraldStrip = new THREE.Mesh(flankStripeGeom, emeraldFlankMat);
    rightEmeraldStrip.position.set(W / 2 + B + 0.001, 0, -D * 0.19);
    cardPivot.add(rightEmeraldStrip);

    const leftSaffronStrip = new THREE.Mesh(flankStripeGeom, saffronFlankMat);
    leftSaffronStrip.position.set(-(W / 2 + B + 0.001), 0, D * 0.19);
    cardPivot.add(leftSaffronStrip);

    const leftEmeraldStrip = new THREE.Mesh(flankStripeGeom, emeraldFlankMat);
    leftEmeraldStrip.position.set(-(W / 2 + B + 0.001), 0, -D * 0.19);
    cardPivot.add(leftEmeraldStrip);

    // 4. Ultra-Crisp Glossy Polycarbonate Laminated Front & Back Card Faces
    const faceW = W - 0.02;
    const faceH = H - 0.02;
    const faceR = R - 0.014;
    const faceGeom = createRoundedFaceGeometry(faceW, faceH, faceR);
    disposableGeometries.push(faceGeom);

    let activeFrontTex = createPlaceholderCardTexture('front');
    let activeBackTex = createPlaceholderCardTexture('back');
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    activeFrontTex.anisotropy = maxAniso;
    activeBackTex.anisotropy = maxAniso;

    // Satin-gloss 4K PVC laminate: zero milky glare wash so printed ink & QR remain laser-sharp
    const frontFaceMat = new THREE.MeshPhysicalMaterial({
      map: activeFrontTex,
      color: '#FFFFFF',
      roughness: 0.42,
      metalness: 0.0,
      clearcoat: 0.32,
      clearcoatRoughness: 0.15,
      reflectivity: 0.55,
      envMapIntensity: 0.16
    });
    const backFaceMat = new THREE.MeshPhysicalMaterial({
      map: activeBackTex,
      color: '#FFFFFF',
      roughness: 0.42,
      metalness: 0.0,
      clearcoat: 0.32,
      clearcoatRoughness: 0.15,
      reflectivity: 0.55,
      envMapIntensity: 0.16
    });
    disposableMaterials.push(frontFaceMat, backFaceMat);

    const frontFaceMesh = new THREE.Mesh(faceGeom, frontFaceMat);
    frontFaceMesh.position.z = halfTotalZ + 0.003;
    cardPivot.add(frontFaceMesh);

    const backFaceMesh = new THREE.Mesh(faceGeom, backFaceMat);
    backFaceMesh.rotation.y = Math.PI;
    backFaceMesh.position.z = -(halfTotalZ + 0.003);
    cardPivot.add(backFaceMesh);

    // 5. Floating Luxury Studio Pedestal: Brushed Gold & Emerald Rings + Grounded Contact Shadow
    const plinthGroup = new THREE.Group();
    plinthGroup.position.set(0, -1.36, 0);
    scene.add(plinthGroup);

    const outerRingGeom = new THREE.TorusGeometry(1.52, 0.016, 18, 96);
    const outerRingMat = new THREE.MeshPhysicalMaterial({
      color: '#D8A236',
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.95,
      envMapIntensity: 1.65
    });
    const outerRing = new THREE.Mesh(outerRingGeom, outerRingMat);
    outerRing.rotation.x = Math.PI / 2;
    plinthGroup.add(outerRing);

    const innerRingGeom = new THREE.TorusGeometry(1.22, 0.009, 14, 80);
    const innerRingMat = new THREE.MeshPhysicalMaterial({
      color: '#126B45',
      metalness: 0.65,
      roughness: 0.22,
      clearcoat: 0.9,
      envMapIntensity: 1.25
    });
    const innerRing = new THREE.Mesh(innerRingGeom, innerRingMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = -0.012;
    plinthGroup.add(innerRing);

    const floorGlowTex = createStudioFloorGlowTexture();
    const shadowGeom = new THREE.PlaneGeometry(4.6, 2.6);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: floorGlowTex,
      transparent: true,
      opacity: 0.84,
      depthWrite: false
    });
    const shadowPlane = new THREE.Mesh(shadowGeom, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.018;
    plinthGroup.add(shadowPlane);

    disposableGeometries.push(outerRingGeom, innerRingGeom, shadowGeom);
    disposableMaterials.push(outerRingMat, innerRingMat, shadowMat);
    disposableTextures.push(floorGlowTex);

    // 6. Soft Warm Saffron Ambient Motes orbiting subtly behind & around the card
    const particleCount = 28;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleAngles = new Float32Array(particleCount);
    const particleRadii = new Float32Array(particleCount);
    const particleHeights = new Float32Array(particleCount);
    const particleSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + (i % 5) * 0.21;
      const radius = 2.0 + ((i * 37) % 100) / 100 * 1.15;
      const y = -1.0 + ((i * 53) % 100) / 100 * 2.1;
      particleAngles[i] = angle;
      particleRadii[i] = radius;
      particleHeights[i] = y;
      particleSpeeds[i] = 0.14 + ((i * 19) % 100) / 100 * 0.2;
      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = y;
      particlePositions[i * 3 + 2] = Math.sin(angle) * radius * 0.55 - 0.35;
    }
    const sparkleGeom = new THREE.BufferGeometry();
    sparkleGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const sparkleTex = createSparkleTexture();
    const sparkleMat = new THREE.PointsMaterial({
      map: sparkleTex,
      size: 0.095,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.NormalBlending,
      color: '#E87722'
    });
    const sparkles = new THREE.Points(sparkleGeom, sparkleMat);
    scene.add(sparkles);
    disposableGeometries.push(sparkleGeom);
    disposableMaterials.push(sparkleMat);
    disposableTextures.push(sparkleTex);

    // Kinematics & 360° Interaction State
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
        if (Math.abs(velocityYaw) > 0.0004) {
          targetYaw += velocityYaw * dt * 60;
          velocityYaw *= Math.pow(0.88, dt * 60);
        }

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

      const floatY = isSoftwareGl ? 0.02 : Math.sin(elapsed * 1.55) * 0.055;
      stageGroup.position.y = floatY;

      if (flourishBoost > 0.001) {
        flourishBoost = Math.max(0, flourishBoost - dt * 0.85);
      }
      const scaleVal = 1 + Math.sin(flourishBoost * Math.PI) * 0.035;
      cardPivot.scale.setScalar(scaleVal);

      outerRing.rotation.z = -elapsed * 0.22;
      innerRing.rotation.z = elapsed * 0.3;
      const shadowScale = 1 - floatY * 0.6;
      shadowPlane.scale.set(shadowScale, shadowScale, 1);
      shadowMat.opacity = 0.88 - floatY * 0.65;

      sparkleMat.opacity = 0.44 + flourishBoost * 0.42;
      const posAttr = sparkleGeom.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const a = particleAngles[i] + elapsed * particleSpeeds[i];
        const r = particleRadii[i];
        posAttr.setXYZ(
          i,
          Math.cos(a) * r,
          particleHeights[i] + Math.sin(elapsed * 0.9 + i) * 0.09,
          Math.sin(a) * r * 0.52 - 0.35
        );
      }
      posAttr.needsUpdate = true;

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

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      const rw = Math.round(rect.width);
      const rh = Math.round(rect.height);
      renderer.setPixelRatio(resolveCard3DPixelRatio(window.devicePixelRatio || 1, isSoftwareGl));
      renderer.setSize(rw, rh, false);
      updateCameraDistance(rw, rh);
      if (isSoftwareGl) {
        requestSoftwareRender();
      }
    });
    resizeObserver.observe(host);

    let textureGenToken = 0;
    const syncTextures = async (nextModel: MembershipCardModel) => {
      const token = ++textureGenToken;
      try {
        const [rawFrontCanvas, rawBackCanvas] = await Promise.all([
          renderMembershipCardSideToCanvas(nextModel, 'front', {
            width: textureSpec.width,
            height: textureSpec.height
          }),
          renderMembershipCardSideToCanvas(nextModel, 'back', {
            width: textureSpec.width,
            height: textureSpec.height
          })
        ]);

        if (disposed || token !== textureGenToken) return;

        const frontCanvas = finishCardFaceCanvasFor3D(rawFrontCanvas);
        const backCanvas = finishCardFaceCanvasFor3D(rawBackCanvas);

        const nextFrontTex = new THREE.CanvasTexture(frontCanvas);
        nextFrontTex.colorSpace = THREE.SRGBColorSpace;
        nextFrontTex.anisotropy = maxAniso;
        nextFrontTex.generateMipmaps = true;
        // LinearMipmapNearestFilter avoids trilinear bleed from coarse mip levels, keeping small card text & QR razor-sharp
        nextFrontTex.minFilter = THREE.LinearMipmapNearestFilter;
        nextFrontTex.magFilter = THREE.LinearFilter;
        nextFrontTex.needsUpdate = true;

        const nextBackTex = new THREE.CanvasTexture(backCanvas);
        nextBackTex.colorSpace = THREE.SRGBColorSpace;
        nextBackTex.anisotropy = maxAniso;
        nextBackTex.generateMipmaps = true;
        nextBackTex.minFilter = THREE.LinearMipmapNearestFilter;
        nextBackTex.magFilter = THREE.LinearFilter;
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

    const syncedKeyRef = { current: modelTextureKeyRef.current };
    void syncTextures(modelRef.current);

    if (isSoftwareGl) {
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

    controlsApiRef.current.syncTextures = async (nextModel: MembershipCardModel) => {
      if (syncedKeyRef.current === modelTextureKeyRef.current) return;
      syncedKeyRef.current = modelTextureKeyRef.current;
      await syncTextures(nextModel);
    };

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

  useEffect(() => {
    if (!controlsApiRef.current) return;
    void controlsApiRef.current.syncTextures(modelRef.current);
  }, [modelTextureKey]);

  if (webglUnavailable || prefersReducedMotion) {
    return (
      <div
        data-testid="membership-card-3d-fallback"
        className="relative overflow-hidden rounded-2xl border border-[#F0CFA0] bg-[radial-gradient(ellipse_78%_72%_at_50%_46%,#FFF9F2_0%,#FFEAD2_48%,#FFD7B0_100%)] p-4 space-y-3"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-[#FF9933]/28 blur-3xl" />
          <div className="absolute -bottom-14 -right-10 w-52 h-52 rounded-full bg-[#FF8A2B]/24 blur-3xl" />
          <img
            src="/bjp_logo.svg"
            alt=""
            className="w-40 h-40 object-contain opacity-[0.18]"
          />
        </div>
        <div className="relative z-10 space-y-3">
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
      </div>
    );
  }

  return (
    <div
      data-testid="membership-card-3d-stage"
      data-facing-side={facingSide}
      data-auto-rotate={autoRotate ? 'on' : 'off'}
      data-textures-ready={texturesReady ? 'true' : 'false'}
      data-texture-tier={textureTier}
      className="rounded-2xl border border-[#DEC9A2] bg-[#FFFDF9] shadow-[0_22px_54px_-22px_rgba(14,24,20,0.42)] overflow-hidden"
    >
      {/* Top Micro Studio Caption Bar (outside the WebGL viewport — zero overlap on the 3D card) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 border-b border-[#E8DAC2] bg-[#FFFDF8]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#FFF2E0] text-[#B8570E] border border-[#F0D3A8] shrink-0">
            <Move3d className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span className="text-[11px] sm:text-xs font-extrabold tracking-wide text-[#171D1A] truncate">
            {tr(
              '3D Metallic Edition Card · 360° Studio View',
              '३D मेटॅलिक ओळखपत्र · ३६०° स्टुडिओ दृश्य',
              '3D मेटैलिक कार्ड · 360° स्टूडियो दृश्य'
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

      {/* Executive Soft Blurred Light-Orange Studio Cyclorama with Centered Lotus Emblem */}
      <div
        data-testid="membership-card-3d-backdrop"
        className="relative w-full overflow-hidden bg-[radial-gradient(ellipse_80%_74%_at_50%_46%,#FFF9F2_0%,#FFECD6_42%,#FFD8B2_78%,#FFC48C_100%)]"
      >
        {/* Blurred warm light-orange studio diffuser orbs (rendered strictly behind the WebGL canvas) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-20 -left-16 w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-[#FF9933]/35 blur-3xl" />
          <div className="absolute -bottom-24 -right-14 w-72 h-72 sm:w-88 sm:h-88 rounded-full bg-[#FF8A2B]/32 blur-3xl" />
          <div className="absolute -top-12 right-6 w-56 h-56 rounded-full bg-[#FFC580]/45 blur-3xl" />
          <div className="absolute bottom-2 left-10 w-52 h-52 rounded-full bg-[#FFB469]/32 blur-3xl" />
          {/* Soft studio cyclorama warm horizon veil & luminous center lift */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(255,253,248,0.68)_0%,rgba(255,236,214,0.22)_46%,rgba(232,119,34,0.14)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#E87722]/16 via-[#FF9933]/6 to-transparent" />
        </div>

        {/* Centered Official Lotus Emblem Watermark Radiating Around the Floating 3D Card */}
        <div
          aria-hidden="true"
          data-testid="membership-card-3d-lotus-backdrop"
          className="pointer-events-none select-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden"
        >
          {/* Soft radiant studio halo rings centered behind the Lotus & card */}
          <div
            className={`absolute rounded-full bg-[radial-gradient(circle,rgba(255,253,248,0.78)_0%,rgba(255,153,51,0.18)_52%,transparent_74%)] border border-[#E87722]/18 shadow-[0_0_72px_18px_rgba(255,153,51,0.20)] ${
              compact
                ? 'w-64 h-64 sm:w-72 sm:h-72'
                : 'w-72 h-72 sm:w-96 sm:h-96 lg:w-[420px] lg:h-[420px]'
            }`}
          />
          <div
            className={`absolute rounded-full border border-[#FF9933]/18 ${
              compact
                ? 'w-52 h-52 sm:w-60 sm:h-60'
                : 'w-60 h-60 sm:w-80 sm:h-80 lg:w-[356px] lg:h-[356px]'
            }`}
          />
          <img
            src="/bjp_logo.svg"
            alt=""
            className={`relative object-contain opacity-[0.22] drop-shadow-[0_12px_26px_rgba(232,119,34,0.18)] ${
              compact
                ? 'w-56 h-56 sm:w-68 sm:h-68'
                : 'w-72 h-72 sm:w-[355px] sm:h-[355px] lg:w-[390px] lg:h-[390px]'
            }`}
          />
        </div>

        <div
          ref={hostRef}
          data-testid="membership-card-3d-canvas-host"
          className={`relative z-10 w-full select-none ${
            compact
              ? 'h-[296px] sm:h-[325px]'
              : 'h-[320px] sm:h-[385px] lg:h-[420px]'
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
