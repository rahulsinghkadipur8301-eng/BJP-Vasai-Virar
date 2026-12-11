import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { FlipHorizontal2, Move3d, RotateCcw, Sparkles } from 'lucide-react';
import { Lang, t } from '../../data/dossier/types';

/**
 * Exact path data from /public/bjp_logo.svg (viewBox 0 0 141 151)
 * Preserves authentic official BJP Lotus geometry without distorting proportions.
 */
const OFFICIAL_BJP_LOTUS_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 141 151" width="141" height="151">
  <path class="s0" fill="#000000" d="m19.4 88.3c-1.1-1.8-0.9-3.4-0.3-5.1 1.4-3.7 4.2-6.2 7.3-8.3 0.4-0.2 0.7-0.5 0.9-0.6-2.1-1.5-4.5-2.8-6.5-4.6-5.1-4.6-7.9-10.6-9.8-17-1.8-5.9-2.4-12.1-2.4-18.2 0-7.7-1.7-15.1-5.3-21.9-1.1-2-2.4-3.9-3.7-5.9 1.4-1.3 3.2-1.5 5-1.5 5.7-0.1 10.9 1.6 15.8 4.4 5.1 3 9.2 7 12.6 11.7 0.2 0.3 0.5 0.6 0.8 1 2.3-7.3-1.5-12.6-5.3-18 2-1.2 4.1-0.9 6.1-0.6 7.6 1.1 13.7 5 18.7 10.6 1.9 2.1 3.4 4.5 5 6.8 0.3 0.3 0.5 0.7 0.5 0.8 4.3-7.2 8.5-14.4 13-22 4.8 6.1 7.8 12.6 10.8 18.9 2.4-2.7 4.8-5.5 7.4-8 3.8-3.6 8.2-6.3 13.2-7.7 2.7-0.7 4.2-0.7 7 0.3-3.4 6.1-4.8 12.5-3.1 19.3 1.4-1.9 2.7-4 4.3-5.8 5.3-6.2 11.7-10.4 19.9-11.7 2.4-0.4 4.9-0.6 7.2 0.1 0.7 0.2 1.4 0.6 2.3 1-0.4 0.5-0.7 0.8-1 1.1-4.4 5-7.3 10.6-7.5 17.4-0.1 3.8 0.2 7.6 0.5 11.4 0.6 8-0.1 15.7-3.5 23.1-2.4 5.3-5.8 9.9-10.1 13.9-0.1 0.1-0.3 0.3-0.4 0.4-0.1 0.1-0.1 0.1-0.1 0.2 4.2 3.8 8 7.7 6 14.3-0.8-0.5-1.4-0.9-2-1.3-1.6-1.1-3.3-1.3-5.1-0.7-2.9 0.8-5.3 2.5-7.5 4.4-3 2.7-6.4 4.5-10.4 5.2-3.8 0.7-7.6 0.5-11.3-1-0.4-0.2-0.9-0.2-1.3-0.1-6.3 1.4-10.8 7-10.7 13 0.1 6.8-0.3 13.6-2.1 20.2-0.7 2.4-1.7 4.6-2.6 6.9q2.7-0.3 5.7-0.6c0.6-0.1 1.2-0.2 1.8 0 1 0.2 1.3 1 1.1 2-0.2 1.1-1.1 2-1.9 2-2.7-0.1-5.4-0.2-8.1-0.1-1.7 0-1.9-1.4-2.6-2.3-0.7-0.8 0-1.3 0.4-1.9 2-2.9 2.9-6.2 3.3-9.7 0.6-4.9 0.9-9.8 1.2-14.7 0.1-1.5-0.4-2-2.1-2.3 0 0.5-0.1 1-0.1 1.5 0 5.4 0 10.7-1.1 16-0.9 4.1-2.2 7.9-5.3 10.9-3.2 3.1-7.2 4.1-11.5 4-2.1-0.1-4.3-0.3-6.4-0.8-2.1-0.5-2.4-2.2-0.8-3.7 1.6-1.6 3.6-1.9 5.8-1.8 2.9 0.2 5.9 0.5 8.8 0.8 1 0.1 1.5-0.3 2-1.1 3.2-4.7 4.7-10 5.2-15.6 0.3-4.4 0.1-8.8-1.6-13-1.2-2.9-3-5.2-5.8-6.8-1.9-1.1-3.7-2.3-5.6-3.4-0.3-0.2-0.8-0.3-1-0.2-4 1.9-8 1.4-12 0.3-2.8-0.8-5.2-2.2-7.5-3.9-2.5-1.8-5.2-3.2-8.2-3.7-2.1-0.1-4 0.4-6 1.7zm37.5 47.4c-1.1 0.1-2.2 0.3-3.2 0.4-1.5 0.1-2.7-0.5-4.2 0-0.2 0.1-0.9 0.3-0.9 0.6 0 0.2 0.2 0.4 0.8 0.6 1.3 0.4 2.2 0.1 5.4 0 1.1 0 1.8-0.5 2.1-1.6z"/>
  <path class="s0" fill="#000000" d="m55.1 145c-0.8-0.1-1.9-0.3-3-0.5-1.4-0.2-2.8-0.5-4.1-0.8-0.4-0.1-0.9-0.4-0.9-0.7 0-0.3 0.3-0.8 0.6-1 1.4-0.8 2.9-1 4.4-0.5 2.1 0.8 4.1 0.5 6.1-0.2 1.1-0.3 2.2-0.6 3.2-0.8 0.3-0.1 0.7-0.1 1.1-0.1 0.9 0.1 1.8 0.4 2 1.4 0.2 1-0.5 1.5-1.3 1.9-0.5 0.3-1 0.5-1.6 0.5-2 0.4-4.1 0.6-6.5 0.8z"/>
  <path class="s0" fill="#000000" d="m83.7 148.6c-1.7-0.2-3.4-0.4-5.1-0.7-0.4-0.1-1.1-0.6-1.1-0.9 0-0.4 0.4-1.1 0.8-1.3 0.9-0.4 1.9-0.8 2.8-0.9 2.6-0.2 5.2-0.3 7.9-0.3 0.6 0 1.3 0.1 1.8 0.4 0.4 0.2 0.9 0.8 1 1.2 0 0.4-0.5 1.1-0.9 1.2-1.2 0.4-2.1 0.8-4.3 1-0.5 0.1-1.5 0.2-2.9 0.3z"/>
  <path class="s0" fill="#000000" d="m74.1 139.7q1.8 0 3.6 0c1 0 1.9 0.3 2.1 1.4 0.2 1-0.7 1.5-1.5 1.7-3.1 1-6.3 1.1-9.4 0.2-1.5-0.4-1.7-1.6-0.4-2.6 0.6-0.4 1.4-0.7 2.1-0.8 1.1 0.1 2.3 0.1 3.5 0.1z"/>
  <path class="s0" fill="#000000" d="m52.5 146.5c1.9-0.4 3.3-0.2 4.1 0.1 0.6 0.2 1.7 0.5 1.8 1.1 0.1 0.7-1.1 1.4-1.5 1.6-0.7 0.4-1.6 1.3-6.8 0.6-1-0.1-2-0.4-3-0.8-0.4-0.2-0.8-0.7-0.8-1.2 0-0.5 0.6-0.8 0.9-1 1.6-0.8 4.2-0.6 5.3-0.4z"/>
  <path class="s0" fill="#000000" d="m88.5 137.3c-0.9 0-1.8 0-2.8 0-0.5 0-1.1 0-1.5-0.3-0.5-0.3-1.3-0.8-1.3-1.3 0-0.5 0.6-1.2 1.1-1.5 2.5-1.1 5.2-1.2 7.9-0.4 0.3 0.1 0.7 0.2 0.8 0.5 0.3 0.6 0.8 1.3 0.7 1.8-0.1 0.5-0.9 1-1.5 1.1-1 0.2-2.2 0.1-3.4 0.1z"/>
  <path class="s0" fill="#000000" d="m89.9 142.2c-1.7-0.1-3.4-0.1-5.1-0.3-1.2-0.1-1.5-0.9-0.6-1.8 0.5-0.5 1.3-1.1 2-1.1q3.9-0.15 7.8 0c1.3 0 2 0.8 1.9 1.7 0 0.3-0.1 0.6-0.3 0.8-0.4 0.5-1.2 0.6-1.8 0.6-1.2 0.1-2.5 0.1-3.9 0.1z"/>
  <path class="s0" fill="#000000" d="m69.8 148.6c-1.6-0.2-2.9-0.3-4.1-0.6-0.5-0.1-1.1-0.8-1.1-1.1 0-0.5 0.6-1.3 1-1.3 2.4-0.3 4.8-1.7 7.4-0.6 0.5 0.2 1.2 0.1 1.7 0.3 0.5 0.2 1 0.7 1.1 1.2 0.1 0.2-0.5 1-0.9 1.1-1.7 0.4-3.5 0.7-5.1 1z"/>
  <path class="s1" fill="#00a650" d="m24.1 82.9c0.1 0.1 0.2 0.2 0.4 0.3 0.6-0.1 1.2-0.2 1.8-0.2 3.4-0.1 5.5 1.7 9.2 3.6 1.5 0.8 3.9 2 7.1 2.8 1.8 0.5 7.2 1.9 8.5 0 0.5-0.7-0.1-1.1 0.3-3.5 0.3-2 0.9-3.5 1-3.8 0.4-0.8 1-2 2.1-3.2-0.2-0.1-0.5-0.2-0.7-0.3-2.7-1.1-5.4-2.2-8.2-3.3-0.6-0.2-1.3-0.3-1.9-0.1-3.4 1.1-6.8 1.6-10.4 0.6-0.5-0.1-1.2-0.1-1.6 0.2-1.7 1.1-3.4 2.2-4.9 3.5-1.1 0.9-1.8 2.3-2.7 3.4z"/>
  <path class="s1" fill="#00a650" d="m70 99.2c1 0.5 2.4 1 3.8 0.5 1.7-0.7 1.5-2.3 3.5-4.5 0.7-0.7 2-2.1 5.4-3.5 1.2-0.5 2.3-1.1 3.3-2 2.9-2.6 3-7.2 0.3-9.7-0.6-0.6-1.2-0.7-2-0.4-7.9 2.9-15.9 2.7-23.8 0.1-1.3-0.4-2-0.1-2.8 0.9-2 2.6-2 6.8 0.1 9.2 1.1 1.3 2.7 2.1 4 3.2 1.9 1.7 3.2 1.4 4.9 2.7 1.6 1.2 2.7 2.6 3.3 3.5z"/>
  <path class="s1" fill="#00a650" d="m90.6 80.3c0.6 0.9 1 1.8 1.3 2.7 0.1 0.5 0.5 2 0.2 4-0.3 2-1 2.2-0.8 2.9 0.5 1.8 5.4 2.6 9.5 1.5 2.2-0.6 3.8-1.7 6.7-3.6 2.8-1.9 3-2.5 4.8-3.4 1.7-0.9 4.2-1.8 7.9-1.9-0.3-0.8-0.7-1.9-1.5-2.9-0.5-0.6-1.1-1.1-1.7-1.6-1.1-0.8-2.3-1-3.7-0.6-1.5 0.5-3.2 0.8-4.7 1.3-3.6 1-7.2 1.2-10.9 0.3-2.7-0.6-4.9 0.2-7.1 1.3z"/>
  <path class="s2" fill="#f47216" d="m72.2 8.7c7.5 11.2 13.4 23 16.2 36.1 1.3 6 2 12.1 0.7 18.3-1.2 5.1-3.7 9.5-7.8 12.7-6 4.6-14.4 4.1-20.2-1.2-5.3-4.8-7.7-10.9-7.8-17.9-0.1-6.9 1.7-13.5 4.1-19.9 3.6-9.8 8.8-18.9 14.6-27.6-0.1-0.2 0-0.3 0.2-0.5zm-39 48.4c-1.7-5.5-2.5-11.2-2.5-17 0-4.2 0.9-8.5 1.3-12.7 0.1-0.5-0.1-1.2-0.4-1.5-2.5-2.8-4.8-5.7-7.5-8.2-5.1-4.6-11-7.4-17.7-7.6 1.3 2.9 2.9 5.7 3.9 8.8 2.6 7.4 3.1 15.1 3.1 22.9 0 4 0.7 7.8 2.2 11.4 2.5 6.2 6.1 11.7 11.7 15.6 4 2.8 8.5 3.6 13.6 2.1-3.8-4.1-6.1-8.8-7.7-13.8zm68.9 17.3c1.8 0.1 3.7 0.5 5.5 0.4 3.9-0.2 7.2-2.1 9.9-4.9 7.4-7.5 11.3-16.6 11-27.2-0.1-5.6-0.6-11.2-0.7-16.7-0.1-4.8 1.4-9.3 4-13.3 0.7-1.1 1.6-2.2 2.5-3.4-3.2 0.1-6.1 0.8-8.9 2.1-7.5 3.6-12.6 9.6-16.2 17-0.2 0.3-0.2 0.8-0.1 1.1 1.2 4.9 2.2 9.9 2.6 14.9 0.4 6 0.1 11.8-1.9 17.5-1.6 4.6-4.1 8.6-7.8 11.9 0.1 0.3 0.1 0.4 0.1 0.6zm-13.4 2.6c9.4-1.8 17.1-9.7 18.8-19.4 1.1-6.5 0.5-13-0.7-19.4-0.9-4.6-2.2-9.1-3.3-13.7-0.9-3.8-1.4-7.6-0.4-11.4 0.4-1.5 0.9-2.9 1.5-4.7-1.6 0.4-3.1 0.7-4.5 1.3-6.5 2.5-10.9 7.3-14.4 13.2-0.2 0.3-0.2 0.9 0 1.3 4.4 8.3 7.5 17.1 8.2 26.6 0.3 3.4 0.4 7-0.1 10.4-0.7 5-3.1 9.4-5.6 13.6-0.5 0.8-0.9 1.5-1.6 2.6 1-0.3 1.5-0.3 2.1-0.4zm-50.7-63.3c1.2 4 0.9 8.2-0.1 12.2-1.6 5.7-2.4 11.5-2.3 17.5 0.1 6.4 1.4 12.5 4.3 18.2 2.8 5.4 6.6 9.8 12.1 12.5 1.2 0.6 2.5 1 3.9 1.6-1.1-1.8-2.1-3.2-2.9-4.8-4-8.1-4.8-16.6-3.2-25.5 1.1-5.9 3.2-11.5 5.5-17.1 0.2-0.5 0.3-1.4 0-1.9-2.8-4.9-6.1-9.4-10.3-13.2-2.8-2.6-5.9-4.6-9.5-5.5 0.9 2.1 1.9 4 2.5 6z"/>
</svg>`;

interface Lotus3DProps {
  currentLang: Lang;
  prefersReducedMotion?: boolean;
}

/**
 * Interactive Two-Sided Sculpted 3D BJP Lotus:
 * - Symmetrically centered around z = 0 (geo.translate(0, 0, -depth / 2)) so BOTH the front (+Z)
 *   AND the back (-Z) display identical sculpted saffron petals, emerald green calyx leaves, and
 *   deep bronze-charcoal relief contours — never a blank or gray back face!
 * - Realistic multi-tier sculptural petal relief with satin-lacquer PBR clearcoat & sheen,
 *   balanced front + rear studio lighting, and golden halo pulse ring.
 * - Click / Tap interactive bloom & celebratory 360° spin flourish + 180° Flip + Reset View controls.
 * - Software-WebGL safe (on-demand rendering when SwiftShader/llvmpipe detected).
 */
export const Lotus3D: React.FC<Lotus3DProps> = ({
  currentLang,
  prefersReducedMotion = false
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const resetFnRef = useRef<(() => void) | null>(null);
  const flipFnRef = useRef<(() => void) | null>(null);
  const pulseFnRef = useRef<(() => void) | null>(null);

  const [webglActive, setWebglActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [facingSide, setFacingSide] = useState<'front' | 'back'>('front');
  const [bloomCount, setBloomCount] = useState(0);

  const handleReset = useCallback(() => {
    setFacingSide('front');
    resetFnRef.current?.();
  }, []);

  const handleFlip180 = useCallback(() => {
    setFacingSide((prev) => (prev === 'front' ? 'back' : 'front'));
    flipFnRef.current?.();
  }, []);

  const handleBloomAnimate = useCallback(() => {
    setBloomCount((c) => c + 1);
    pulseFnRef.current?.();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setWebglActive(false);
      return;
    }

    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envTex: THREE.Texture | null = null;
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let isSoftwareGl = false;

    const targetRot = { x: 0.06, y: -0.22 };
    const currentRot = { x: 0.06, y: -0.22 };
    let dragging = false;
    let movedDuringPointer = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let hovering = false;

    // Interactive click-to-bloom pulse state (0 = idle, 1 -> 0 smooth decay)
    let pulseEnergy = 0;

    try {
      const probe = document.createElement('canvas');
      const gl =
        probe.getContext('webgl2', { antialias: true, alpha: true }) ||
        probe.getContext('webgl', { antialias: true, alpha: true });
      if (!gl) {
        setWebglActive(false);
        return;
      }

      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      isSoftwareGl = /SwiftShader|llvmpipe|Software|Basic Render/i.test(rendererStr);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.25 : 2));

      const width = host.clientWidth || 360;
      const height = host.clientHeight || 340;
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      host.innerHTML = '';
      host.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(31, width / Math.max(1, height), 0.1, 60);
      camera.position.set(0, 0.12, 7.1);
      camera.lookAt(0, 0, 0);

      // Studio PBR reflections
      pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTex = pmrem.fromScene(roomEnv, 0.04).texture;
      scene.environment = envTex;
      roomEnv.dispose();

      // Symmetric Dual-Sided Studio Lighting (illuminates both +Z front & -Z back equally vividly!)
      const hemi = new THREE.HemisphereLight(0xfffaf2, 0xd9e8df, 1.05);
      scene.add(hemi);

      const frontKey = new THREE.DirectionalLight(0xffedd4, 1.5);
      frontKey.position.set(4.2, 5.8, 6.2);
      scene.add(frontKey);

      const backKey = new THREE.DirectionalLight(0xffedd4, 1.45);
      backKey.position.set(-4.2, 5.5, -6.2);
      scene.add(backKey);

      const goldRimLeft = new THREE.DirectionalLight(0xffbe6b, 0.65);
      goldRimLeft.position.set(-5.0, 1.5, 2.5);
      scene.add(goldRimLeft);

      const emeraldRimRight = new THREE.DirectionalLight(0x7dd4a5, 0.58);
      emeraldRimRight.position.set(5.0, -2.2, -2.5);
      scene.add(emeraldRimRight);

      // Root & Pivot
      const lotusRoot = new THREE.Group();
      scene.add(lotusRoot);

      const emblemPivot = new THREE.Group();
      lotusRoot.add(emblemPivot);

      // Realistic sculpted metallic-lacquer & satin-petal PBR materials (deep rich dark orange & dark green)
      const outlineMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#181614'),
        roughness: 0.34,
        metalness: 0.52,
        clearcoat: 0.32,
        clearcoatRoughness: 0.28,
        side: THREE.DoubleSide
      });

      const greenMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#094F2D'),
        emissive: new THREE.Color('#042917'),
        emissiveIntensity: 0.16,
        roughness: 0.28,
        metalness: 0.12,
        sheen: 0.6,
        sheenRoughness: 0.42,
        sheenColor: new THREE.Color('#27945B'),
        clearcoat: 0.65,
        clearcoatRoughness: 0.2,
        side: THREE.DoubleSide
      });

      const saffronPetalMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#CC4900'),
        emissive: new THREE.Color('#8F2E00'),
        emissiveIntensity: 0.16,
        roughness: 0.26,
        metalness: 0.12,
        sheen: 0.8,
        sheenRoughness: 0.36,
        sheenColor: new THREE.Color('#FF9F45'),
        clearcoat: 0.78,
        clearcoatRoughness: 0.16,
        side: THREE.DoubleSide
      });

      const saffronCenterPetalMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#DF5600'),
        emissive: new THREE.Color('#9E3400'),
        emissiveIntensity: 0.2,
        roughness: 0.22,
        metalness: 0.14,
        sheen: 0.9,
        sheenRoughness: 0.32,
        sheenColor: new THREE.Color('#FFB25C'),
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
        side: THREE.DoubleSide
      });

      materials.push(outlineMat, greenMat, saffronPetalMat, saffronCenterPetalMat);

      const loader = new SVGLoader();
      const parsed = loader.parse(OFFICIAL_BJP_LOTUS_SVG);

      // Normalize 141x151 SVG into centered ~3.35-unit 3D sculpture
      const scale = 0.0228;
      const offsetX = -70.5 * scale;
      const offsetY = 75.5 * scale;

      const svgContainer = new THREE.Group();
      emblemPivot.add(svgContainer);

      const petalMeshes: THREE.Mesh[] = [];

      parsed.paths.forEach((shapePath) => {
        const styleObj = shapePath.userData?.style as { fill?: string } | undefined;
        const fill = String(styleObj?.fill || '').toLowerCase();
        const shapes = shapePath.toShapes();

        const isSaffron = fill.includes('f47216');
        const isGreen = fill.includes('00a650');

        shapes.forEach((shape, sIdx) => {
          // Give the central upright petal slightly deeper sculptural prominence on BOTH front & back
          const isCenterPetal = isSaffron && sIdx === 0;
          const depth = isCenterPetal ? 17.5 : isSaffron ? 14.5 : isGreen ? 12.2 : 8.4;
          const bevelThickness = isCenterPetal ? 3.8 : isSaffron ? 3.1 : isGreen ? 2.4 : 1.0;
          const bevelSize = isCenterPetal ? 1.45 : isSaffron ? 1.2 : isGreen ? 0.95 : 0.55;

          const geo = new THREE.ExtrudeGeometry(shape, {
            depth,
            bevelEnabled: true,
            bevelThickness,
            bevelSize,
            bevelSegments: isSoftwareGl ? 2 : 5,
            curveSegments: isSoftwareGl ? 10 : 18
          });

          // CRITICAL: Center geometry symmetrically around z = 0 so Front (+Z) and Back (-Z) are IDENTICAL!
          geo.translate(0, 0, -depth / 2);
          geo.computeVertexNormals();
          geometries.push(geo);

          const mat = isCenterPetal
            ? saffronCenterPetalMat
            : isSaffron
            ? saffronPetalMat
            : isGreen
            ? greenMat
            : outlineMat;

          const mesh = new THREE.Mesh(geo, mat);
          mesh.position.z = 0;
          svgContainer.add(mesh);

          if (isSaffron) {
            petalMeshes.push(mesh);
          }
        });
      });

      // Flip SVG Y-down to Three.js Y-up and center cleanly
      svgContainer.scale.set(scale, -scale, scale);
      svgContainer.position.set(offsetX, offsetY, 0);

      // Subtle champagne-gold architectural halo ring & bloom aura ring
      const ringGeo = new THREE.TorusGeometry(1.56, 0.018, 12, 72);
      const ringMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#C8A66E'),
        roughness: 0.28,
        metalness: 0.78,
        transparent: true,
        opacity: 0.52
      });
      geometries.push(ringGeo);
      materials.push(ringMat);
      const plinthRing = new THREE.Mesh(ringGeo, ringMat);
      plinthRing.rotation.x = Math.PI / 2;
      plinthRing.position.y = -1.94;
      lotusRoot.add(plinthRing);

      // Expanding radiant golden pulse ring triggered on click-to-bloom
      const haloGeo = new THREE.TorusGeometry(1.75, 0.025, 10, 64);
      const haloMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FF9933'),
        transparent: true,
        opacity: 0
      });
      geometries.push(haloGeo);
      materials.push(haloMat);
      const bloomHalo = new THREE.Mesh(haloGeo, haloMat);
      lotusRoot.add(bloomHalo);

      // Soft contact shadow canvas texture
      const shadowCanvas = document.createElement('canvas');
      shadowCanvas.width = 256;
      shadowCanvas.height = 256;
      const sctx = shadowCanvas.getContext('2d');
      if (sctx) {
        const grad = sctx.createRadialGradient(128, 128, 10, 128, 128, 120);
        grad.addColorStop(0, 'rgba(21, 25, 29, 0.24)');
        grad.addColorStop(0.55, 'rgba(232, 119, 34, 0.1)');
        grad.addColorStop(1, 'rgba(21, 25, 29, 0)');
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, 256, 256);
      }
      const shadowTex = new THREE.CanvasTexture(shadowCanvas);
      const shadowGeo = new THREE.PlaneGeometry(3.6, 3.6);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false
      });
      geometries.push(shadowGeo);
      materials.push(shadowMat);
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.y = -1.98;
      lotusRoot.add(shadowPlane);

      setWebglActive(true);

      let time = 0;
      const renderFrame = () => {
        if (disposed || !renderer || !scene || !camera) return;

        currentRot.x += (targetRot.x - currentRot.x) * (isSoftwareGl ? 0.45 : 0.13);
        currentRot.y += (targetRot.y - currentRot.y) * (isSoftwareGl ? 0.45 : 0.13);

        if (pulseEnergy > 0.004) {
          pulseEnergy *= isSoftwareGl ? 0.82 : 0.945;
        } else {
          pulseEnergy = 0;
        }

        // Click-to-bloom sculptural breathing + golden radiance
        const bloomScale = 1 + Math.sin(pulseEnergy * Math.PI) * 0.095;
        emblemPivot.scale.setScalar(bloomScale);
        saffronPetalMat.emissiveIntensity = 0.14 + pulseEnergy * 0.48;
        saffronCenterPetalMat.emissiveIntensity = 0.18 + pulseEnergy * 0.56;
        greenMat.emissiveIntensity = 0.14 + pulseEnergy * 0.25;

        // Subtle petal depth relief swell on bloom
        petalMeshes.forEach((m, idx) => {
          const factor = idx === 0 ? 1.25 : 1.0;
          m.scale.z = 1 + pulseEnergy * 0.22 * factor;
        });

        // Radiant expanding halo ring
        if (pulseEnergy > 0.01) {
          const progress = 1 - pulseEnergy;
          bloomHalo.scale.setScalar(0.88 + progress * 0.65);
          haloMat.opacity = pulseEnergy * 0.55;
        } else {
          haloMat.opacity = 0;
        }

        if (!dragging && !isSoftwareGl) {
          time += 0.013;
          targetRot.y += hovering ? 0.0024 : 0.0045;
          emblemPivot.position.y = Math.sin(time) * 0.065;
        } else {
          emblemPivot.position.y = pulseEnergy * 0.08;
        }

        emblemPivot.rotation.x = currentRot.x;
        emblemPivot.rotation.y = currentRot.y;
        plinthRing.rotation.z = currentRot.y * 0.35;

        renderer.render(scene, camera);

        const delta =
          Math.abs(targetRot.x - currentRot.x) + Math.abs(targetRot.y - currentRot.y);

        if (!isSoftwareGl) {
          rafId = window.requestAnimationFrame(renderFrame);
        } else if (delta > 0.01 || pulseEnergy > 0.01) {
          timerId = window.setTimeout(() => {
            if (!disposed) renderFrame();
          }, 42);
        }
      };

      const requestRender = () => {
        if (disposed) return;
        if (isSoftwareGl) {
          if (timerId) window.clearTimeout(timerId);
          timerId = window.setTimeout(() => {
            if (!disposed) renderFrame();
          }, 28);
        } else if (!rafId) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      };

      const triggerBloomFlourish = () => {
        pulseEnergy = 1;
        targetRot.y += Math.PI * 2;
        requestRender();
      };

      resetFnRef.current = () => {
        targetRot.x = 0.06;
        targetRot.y = -0.22;
        pulseEnergy = 0.45;
        requestRender();
      };

      flipFnRef.current = () => {
        targetRot.y += Math.PI;
        pulseEnergy = 0.55;
        requestRender();
      };

      pulseFnRef.current = () => {
        triggerBloomFlourish();
      };

      const onPointerDown = (e: PointerEvent) => {
        dragging = true;
        movedDuringPointer = false;
        setIsDragging(true);
        downX = e.clientX;
        downY = e.clientY;
        lastX = e.clientX;
        lastY = e.clientY;
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
          movedDuringPointer = true;
        }
        lastX = e.clientX;
        lastY = e.clientY;
        targetRot.y += dx * 0.011;
        targetRot.x = Math.max(-0.52, Math.min(0.52, targetRot.x + dy * 0.008));
        requestRender();
      };

      const onPointerUp = () => {
        if (dragging && !movedDuringPointer) {
          setBloomCount((c) => c + 1);
          triggerBloomFlourish();
        }
        dragging = false;
        setIsDragging(false);
      };

      const onPointerEnter = () => {
        hovering = true;
      };
      const onPointerLeave = () => {
        hovering = false;
        dragging = false;
        setIsDragging(false);
      };

      const onResize = () => {
        if (disposed || !renderer || !camera || !host) return;
        const w = host.clientWidth || 360;
        const h = host.clientHeight || 340;
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      };

      const canvas = renderer.domElement;
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
      canvas.addEventListener('pointerenter', onPointerEnter);
      canvas.addEventListener('pointerleave', onPointerLeave);
      window.addEventListener('resize', onResize, { passive: true });

      renderFrame();

      return () => {
        disposed = true;
        resetFnRef.current = null;
        flipFnRef.current = null;
        pulseFnRef.current = null;
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('pointerenter', onPointerEnter);
        canvas.removeEventListener('pointerleave', onPointerLeave);
        window.removeEventListener('resize', onResize);
        if (rafId) window.cancelAnimationFrame(rafId);
        if (timerId) window.clearTimeout(timerId);
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        shadowTex.dispose();
        envTex?.dispose();
        pmrem?.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode) {
            renderer.domElement.parentNode.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      setWebglActive(false);
    }
  }, [prefersReducedMotion]);

  return (
    <div
      data-testid="lotus-3d-panel"
      data-facing-side={facingSide}
      data-bloom-count={bloomCount}
      className="bg-[#FFFDF8]/92 border border-[#E6DFD3] shadow-[0_20px_44px_-26px_rgba(21,25,29,0.14)] rounded-3xl p-5 sm:p-6 flex flex-col justify-between h-full"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B8520A]">
            {t(
              {
                mr: 'दोन्ही बाजूंनी रंगीत त्रिमितीय प्रतीक',
                en: 'Two-Sided Sculpted 3D Emblem',
                hi: 'दोनों तरफ से रंगीन 3D प्रतीक'
              },
              currentLang
            )}
          </p>
          <h3 className="bjp-card-title mt-1 text-lg sm:text-xl">
            {t(
              {
                mr: 'पक्ष चिन्ह: कमळ (Lotus)',
                en: 'Party Symbol: Lotus (कमळ)',
                hi: 'पार्टी चिह्न: कमल (Lotus)'
              },
              currentLang
            )}
          </h3>
        </div>

        {/* Interactive Controls: Bloom, 180° Flip, Reset */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="lotus-3d-bloom"
            onClick={handleBloomAnimate}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#FFF4E8] border border-[#FF9933]/45 hover:bg-[#FFE8CE] text-[11.5px] font-bold text-[#B8520A] transition-colors cursor-pointer min-h-[36px]"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t({ mr: 'अ‍ॅनिमेट', en: 'Bloom', hi: 'एनिमेट' }, currentLang)}</span>
          </button>

          <button
            type="button"
            data-testid="lotus-3d-flip"
            onClick={handleFlip180}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#FFFDF8] border border-[#DDD5C7] hover:border-[#126B45] text-[11.5px] font-bold text-[#15191D] transition-colors cursor-pointer min-h-[36px]"
          >
            <FlipHorizontal2 className="w-3.5 h-3.5 text-[#126B45]" aria-hidden="true" />
            <span>180°</span>
          </button>

          <button
            type="button"
            data-testid="lotus-3d-reset"
            onClick={handleReset}
            aria-label={t({ mr: 'मूळ स्थिती', en: 'Reset View', hi: 'रीसेट करें' }, currentLang)}
            className="inline-flex items-center justify-center p-2 rounded-xl bg-[#FFFDF8] border border-[#DDD5C7] hover:border-[#126B45] text-[#15191D] transition-colors cursor-pointer min-h-[36px] min-w-[36px]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#E87722]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 3D Canvas Stage (no backdrop-filter over canvas; touch-action pan-y preserves mobile scroll) */}
      <div className="relative my-4 rounded-2xl overflow-hidden bg-gradient-to-b from-[#FAF5EC] via-[#FFFDF8] to-[#EFE7DA] border border-[#E6DFD3] h-[290px] sm:h-[330px] lg:h-[365px] flex items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(255, 153, 51, 0.18) 0%, rgba(18, 107, 69, 0.07) 56%, transparent 78%)'
          }}
        />

        <div
          ref={hostRef}
          data-webgl-active={webglActive ? 'true' : 'false'}
          style={{ touchAction: 'pan-y' }}
          className={`relative z-10 w-full h-full ${
            webglActive ? (isDragging ? 'cursor-grabbing' : 'cursor-pointer') : 'hidden'
          }`}
          role="img"
          aria-label={t(
            {
              mr: 'संवादात्मक त्रिमितीय भाजप कमळ — अ‍ॅनिमेशनसाठी क्लिक करा किंवा ३६० अंश फिरवण्यासाठी ड्रॅग करा',
              en: 'Interactive two-sided 3D BJP Lotus symbol — click for bloom animation or drag to rotate 360 degrees',
              hi: 'इंटरैक्टिव 3D भाजपा कमल प्रतीक — एनिमेशन के लिए क्लिक करें या 360 डिग्री घुमाने हेतु ड्रैग करें'
            },
            currentLang
          )}
        />

        {/* Graceful Animated Fallback when WebGL unavailable or reduced motion active */}
        {!webglActive && (
          <button
            type="button"
            onClick={handleBloomAnimate}
            className="relative z-10 flex flex-col items-center justify-center p-6 cursor-pointer group"
          >
            <img
              src="/bjp_logo.svg"
              alt="BJP Lotus Symbol"
              className="w-44 h-44 sm:w-52 sm:h-52 object-contain drop-shadow-[0_14px_24px_rgba(21,25,29,0.16)] transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        )}
      </div>

      {/* Interactive Footer Hint */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E6DFD3] text-xs text-[#58626B]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#15191D]">
          <Move3d className="w-4 h-4 text-[#126B45]" aria-hidden="true" />
          <span>
            {t(
              {
                mr: 'क्लिक करून अ‍ॅनिमेट करा · ड्रॅग करून ३६०° पहा',
                en: 'Click to bloom & spin · Drag 360° (same color front & back)',
                hi: 'क्लिक कर एनिमेट करें · 360° घुमाएँ (दोनों तरफ रंगीन)'
              },
              currentLang
            )}
          </span>
        </span>
      </div>
    </div>
  );
};
