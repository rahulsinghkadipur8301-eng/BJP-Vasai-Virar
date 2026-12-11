import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Backdrop3DMode,
  computeBackdropPlacement,
  resolveBackdrop3DMode
} from '../../utils/backdropRules';
import { buildOfficialBjpLotusGroup } from './buildOfficialBjpLotusGroup';

interface BjpRegionalBackdrop3DProps {
  prefersReducedMotion?: boolean;
}

/**
 * Site-wide software-WebGL-guarded Three.js architectural backdrop:
 * - Mobile (< 768px): Sculpted two-sided 3D Official BJP Lotus Logo rotating smoothly in 3D
 *   with dual-sided studio lighting and subtle golden orbital contours.
 * - Desktop (>= 768px): Sculpted 3D lotus-petal floral bloom + Palghar contour rings.
 * - Uses fence-sync afterDraw() pacing on software WebGL so rendering never blocks the UI thread.
 */
export const BjpRegionalBackdrop3D: React.FC<BjpRegionalBackdrop3DProps> = ({
  prefersReducedMotion = false
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [lotusMode, setLotusMode] = useState<Backdrop3DMode>(() =>
    typeof window !== 'undefined' ? resolveBackdrop3DMode(window.innerWidth) : 'desktop-petal-lotus'
  );

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setWebglReady(false);
      return;
    }

    const host = containerRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let envTexture: THREE.Texture | null = null;
    let pmremGenerator: THREE.PMREMGenerator | null = null;
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let pointerX = 0;
    let pointerY = 0;
    let isSoftwareGl = false;
    let currentMode: Backdrop3DMode = resolveBackdrop3DMode(window.innerWidth);

    try {
      const probeCanvas = document.createElement('canvas');
      const glProbe =
        probeCanvas.getContext('webgl2', { antialias: true, alpha: true }) ||
        probeCanvas.getContext('webgl', { antialias: true, alpha: true });
      if (!glProbe) {
        setWebglReady(false);
        return;
      }

      const dbg = glProbe.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = dbg
        ? String(glProbe.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
        : '';
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
      glProbe.getExtension('WEBGL_lose_context')?.loseContext();

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false
      });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      host.innerHTML = '';
      host.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(34, width / Math.max(1, height), 0.1, 80);
      camera.position.set(0, 0.25, 10.6);
      camera.lookAt(0, 0, 0);

      // Studio IBL via RoomEnvironment (zero external HDR fetches)
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTexture = pmremGenerator.fromScene(roomEnv, 0.04).texture;
      scene.environment = envTexture;
      roomEnv.dispose();

      // Balanced Dual-Sided Studio Rig so both Front (+Z) and Back (-Z) of the rotating 3D Lotus shine vividly
      const hemi = new THREE.HemisphereLight(0xfffaf2, 0xd4e8dc, 1.08);
      scene.add(hemi);
      const frontKey = new THREE.DirectionalLight(0xffe8c8, 1.48);
      frontKey.position.set(4.5, 6.2, 6.5);
      scene.add(frontKey);
      const backKey = new THREE.DirectionalLight(0xffe8c8, 1.38);
      backKey.position.set(-4.5, 5.4, -6.5);
      scene.add(backKey);
      const saffronRim = new THREE.DirectionalLight(0xffb357, 0.55);
      saffronRim.position.set(-5.2, 1.5, 2.5);
      scene.add(saffronRim);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // ============================================================
      // 1. MOBILE MODE (< 768px): Sculpted 3D Moving Official BJP Lotus Logo
      // ============================================================
      const mobileLogoRoot = new THREE.Group();
      const officialLotus = buildOfficialBjpLotusGroup({
        isSoftwareGl,
        scale: 0.0142,
        vividBackdrop: true
      });
      geometries.push(...officialLotus.geometries);
      materials.push(...officialLotus.materials);
      mobileLogoRoot.add(officialLotus.group);

      // Delicate champagne-gold & emerald orbital halos framing the 3D BJP Lotus logo on mobile
      const mobileRings: THREE.Mesh[] = [];
      [1.26, 1.54].forEach((radius, idx) => {
        const ringGeo = new THREE.TorusGeometry(radius, 0.014, 8, 64);
        geometries.push(ringGeo);
        const ringMat = new THREE.MeshStandardMaterial({
          color: idx === 0 ? '#F28B32' : '#126B45',
          roughness: 0.3,
          metalness: 0.55,
          transparent: true,
          opacity: idx === 0 ? 0.55 : 0.42
        });
        materials.push(ringMat);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = 0.58 + idx * 0.24;
        ring.rotation.y = idx === 0 ? -0.22 : 0.28;
        mobileLogoRoot.add(ring);
        mobileRings.push(ring);
      });
      rootGroup.add(mobileLogoRoot);

      // ============================================================
      // 2. DESKTOP MODE (>= 768px): Sculpted Architectural Lotus Flower
      // ============================================================
      const desktopLotusRoot = new THREE.Group();
      const createPetalShape = (w: number, h: number) => {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.bezierCurveTo(w * 0.76, h * 0.24, w * 0.96, h * 0.7, 0, h);
        shape.bezierCurveTo(-w * 0.96, h * 0.7, -w * 0.76, h * 0.24, 0, 0);
        return shape;
      };

      const outerPetalGeo = new THREE.ExtrudeGeometry(createPetalShape(0.76, 2.28), {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 2,
        curveSegments: 14
      });
      outerPetalGeo.translate(0, 0.34, -0.04);
      geometries.push(outerPetalGeo);

      const innerPetalGeo = new THREE.ExtrudeGeometry(createPetalShape(0.52, 1.66), {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.024,
        bevelSize: 0.02,
        bevelSegments: 2,
        curveSegments: 12
      });
      innerPetalGeo.translate(0, 0.26, -0.03);
      geometries.push(innerPetalGeo);

      const saffronMat = isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: new THREE.Color('#FF7A14'),
            emissive: new THREE.Color('#D95600'),
            emissiveIntensity: 0.22,
            roughness: 0.34,
            metalness: 0.18
          })
        : new THREE.MeshPhysicalMaterial({
            color: new THREE.Color('#FF801A'),
            emissive: new THREE.Color('#CC4D00'),
            emissiveIntensity: 0.2,
            roughness: 0.28,
            metalness: 0.16,
            clearcoat: 0.45,
            clearcoatRoughness: 0.22
          });
      const goldMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#E3A842'),
        emissive: new THREE.Color('#8A5B10'),
        emissiveIntensity: 0.14,
        roughness: 0.28,
        metalness: 0.62
      });
      const forestMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#127A4B'),
        emissive: new THREE.Color('#094228'),
        emissiveIntensity: 0.18,
        roughness: 0.36,
        metalness: 0.22
      });
      const stamenMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#FFD275'),
        emissive: new THREE.Color('#FF9933'),
        emissiveIntensity: 0.45,
        roughness: 0.22,
        metalness: 0.55
      });
      materials.push(saffronMat, goldMat, forestMat, stamenMat);

      const desktopFlowerSpin = new THREE.Group();
      const outerCount = 8;
      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2;
        const pivot = new THREE.Group();
        pivot.rotation.z = angle;
        const mesh = new THREE.Mesh(outerPetalGeo, i % 2 === 0 ? saffronMat : goldMat);
        mesh.rotation.x = 0.22;
        pivot.add(mesh);
        desktopFlowerSpin.add(pivot);
      }
      const innerCount = 8;
      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2 + Math.PI / innerCount;
        const pivot = new THREE.Group();
        pivot.rotation.z = angle;
        const mesh = new THREE.Mesh(innerPetalGeo, forestMat);
        mesh.rotation.x = 0.38;
        mesh.position.z = 0.16;
        pivot.add(mesh);
        desktopFlowerSpin.add(pivot);
      }
      const coreGeo = new THREE.SphereGeometry(0.46, 20, 16);
      coreGeo.scale(1, 1, 0.58);
      geometries.push(coreGeo);
      const coreMesh = new THREE.Mesh(coreGeo, stamenMat);
      coreMesh.position.z = 0.22;
      desktopFlowerSpin.add(coreMesh);

      const contourRadii = [2.85, 3.45, 4.15];
      contourRadii.forEach((radius, idx) => {
        const ringGeo = new THREE.TorusGeometry(radius, 0.018, 8, 72);
        geometries.push(ringGeo);
        const ringMat = new THREE.MeshStandardMaterial({
          color: idx === 1 ? '#126B45' : idx === 0 ? '#FF8A22' : '#C89F5C',
          roughness: 0.34,
          metalness: 0.48,
          transparent: true,
          opacity: idx === 0 ? 0.72 : idx === 1 ? 0.58 : 0.45
        });
        materials.push(ringMat);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = 0.3 + idx * 0.08;
        ring.rotation.y = -0.16 + idx * 0.12;
        desktopLotusRoot.add(ring);
      });
      desktopLotusRoot.add(desktopFlowerSpin);
      rootGroup.add(desktopLotusRoot);

      setWebglReady(true);

      const clockStart = performance.now();

      const afterDraw = (cb: () => void) => {
        if (!renderer) {
          cb();
          return;
        }
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
            if (status === gl.UNSIGNALED) {
              timerId = window.setTimeout(poll, 8);
            } else {
              if (sync) gl.deleteSync(sync);
              timerId = window.setTimeout(cb, 80);
            }
          };
          timerId = window.setTimeout(poll, 8);
        } else {
          timerId = window.setTimeout(cb, 90);
        }
      };

      const applyResponsivePlacement = (w: number) => {
        const nextMode = resolveBackdrop3DMode(w);
        if (nextMode !== currentMode) {
          currentMode = nextMode;
          setLotusMode(nextMode);
        }
        const placement = computeBackdropPlacement(w, nextMode);
        mobileLogoRoot.visible = nextMode === 'mobile-official-lotus';
        desktopLotusRoot.visible = nextMode === 'desktop-petal-lotus';

        if (camera) {
          camera.position.z = nextMode === 'mobile-official-lotus' ? 9.4 : 11.2;
          camera.lookAt(0, 0, 0);
        }
        rootGroup.position.x = placement.x;
        rootGroup.scale.setScalar(placement.scale);
      };

      const updateScenePose = () => {
        const elapsed = (performance.now() - clockStart) * 0.001;
        scrollCurrent += (scrollTarget - scrollCurrent) * (isSoftwareGl ? 0.55 : 0.14);

        if (currentMode === 'mobile-official-lotus') {
          // Graceful continuous 3D spinning & gentle floating of the Official BJP Lotus Logo on mobile
          const spinY = isSoftwareGl ? -0.26 + scrollCurrent * 1.45 : elapsed * 0.42 + scrollCurrent * 1.25;
          const floatY = isSoftwareGl ? 0 : Math.sin(elapsed * 0.9) * 0.16;
          const tiltX = isSoftwareGl ? 0.06 : 0.06 + Math.sin(elapsed * 0.55) * 0.09;
          const breathe = isSoftwareGl ? 1 : 1 + Math.sin(elapsed * 0.85) * 0.03;

          officialLotus.group.rotation.y = spinY;
          officialLotus.group.rotation.x = tiltX;
          officialLotus.group.scale.setScalar(breathe);

          mobileRings.forEach((ring, idx) => {
            ring.rotation.z = (idx === 0 ? 1 : -1) * (isSoftwareGl ? 0.25 + scrollCurrent : elapsed * 0.28 + scrollCurrent * 0.8);
          });

          rootGroup.rotation.x = 0;
          rootGroup.rotation.y = 0;
          rootGroup.position.y = 0.08 + floatY - scrollCurrent * 0.32;
        } else {
          // Desktop 3D architectural petal lotus
          const idleSpin = isSoftwareGl ? 0.18 : elapsed * 0.22;
          const idleFloat = isSoftwareGl ? 0 : Math.sin(elapsed * 0.75) * 0.18;
          const breathe = isSoftwareGl ? 1 : 1 + Math.sin(elapsed * 0.9) * 0.025;
          desktopFlowerSpin.rotation.z = scrollCurrent * 0.52 + pointerX * 0.14 + idleSpin;
          desktopFlowerSpin.scale.setScalar(breathe);
          rootGroup.rotation.x =
            0.16 +
            scrollCurrent * 0.16 +
            pointerY * 0.08 +
            Math.cos(elapsed * 0.45) * (isSoftwareGl ? 0 : 0.045);
          rootGroup.rotation.y =
            -0.18 + pointerX * 0.16 + Math.sin(elapsed * 0.35) * (isSoftwareGl ? 0 : 0.09);
          rootGroup.position.y = 0.2 - scrollCurrent * 1.05 + idleFloat;
        }
      };

      const renderOnce = () => {
        if (disposed || !renderer || !scene || !camera) return;
        updateScenePose();
        renderer.render(scene, camera);
      };

      const requestRender = () => {
        if (disposed) return;
        if (!isSoftwareGl) return; // GPU uses continuous rAF loop
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        rafId = window.requestAnimationFrame(() => {
          renderDirty = false;
          renderOnce();
          afterDraw(() => {
            renderBusy = false;
            if (renderDirty && !disposed) requestRender();
          });
        });
      };

      const gpuTick = () => {
        if (disposed) return;
        renderOnce();
        rafId = window.requestAnimationFrame(gpuTick);
      };

      const onScroll = () => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollTarget = Math.min(1, Math.max(0, window.scrollY / docH));
        requestRender();
      };

      const onPointerMove = (e: PointerEvent) => {
        if (isSoftwareGl || e.pointerType !== 'mouse') return;
        pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      };

      const onResize = () => {
        if (disposed || !renderer || !camera || !host) return;
        const w = host.clientWidth || window.innerWidth;
        const h = host.clientHeight || window.innerHeight;
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        applyResponsivePlacement(w);
        requestRender();
      };

      applyResponsivePlacement(width);
      if (isSoftwareGl) {
        renderOnce();
      } else {
        gpuTick();
      }

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });

      return () => {
        disposed = true;
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        if (rafId) window.cancelAnimationFrame(rafId);
        if (timerId) window.clearTimeout(timerId);
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        envTexture?.dispose();
        pmremGenerator?.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode) {
            renderer.domElement.parentNode.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      setWebglReady(false);
    }
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      data-testid="backdrop-motion-lotus"
      data-webgl-ready={webglReady ? 'true' : 'false'}
      data-lotus-mode={lotusMode}
      className="pointer-events-none fixed inset-0 z-0 opacity-60 md:opacity-100"
    >
      <div ref={containerRef} className="absolute inset-0" />
      {!webglReady && (
        <div className="absolute inset-0 flex items-center justify-center md:justify-end md:pr-14 opacity-95">
          {lotusMode === 'mobile-official-lotus' ? (
            <img
              src="/bjp_logo.svg"
              alt=""
              className={`w-[240px] h-auto drop-shadow-[0_18px_30px_rgba(204,73,0,0.22)] ${
                prefersReducedMotion ? '' : 'bjp-map-ambient-float'
              }`}
            />
          ) : (
            <svg
              viewBox="0 0 240 240"
              className={`w-[260px] sm:w-[420px] h-auto ${
                prefersReducedMotion ? '' : 'animate-[spin_42s_linear_infinite]'
              }`}
            >
              <g transform="translate(120,120)">
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
                  <path
                    key={`outer-${deg}`}
                    d="M0,-12 C22,-42 28,-78 0,-104 C-28,-78 -22,-42 0,-12 Z"
                    fill={idx % 2 === 0 ? '#FF801A' : '#E3A842'}
                    transform={`rotate(${deg})`}
                  />
                ))}
                {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
                  <path
                    key={`inner-${deg}`}
                    d="M0,-8 C15,-30 18,-56 0,-74 C-18,-56 -15,-30 0,-8 Z"
                    fill="#127A4B"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle r="16" fill="#FFD275" stroke="#FF801A" strokeWidth="3" />
              </g>
            </svg>
          )}
        </div>
      )}
    </div>
  );
};
