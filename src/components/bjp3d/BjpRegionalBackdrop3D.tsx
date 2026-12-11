import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildOfficialBjpLotusGroup } from './buildOfficialBjpLotusGroup';
import {
  Backdrop3DMode,
  computeBackdropPlacement,
  resolveBackdrop3DMode
} from '../../utils/backdropRules';

interface BjpRegionalBackdrop3DProps {
  prefersReducedMotion?: boolean;
  /** When true (e.g. mobile homepage playing 4 background videos), pauses the rAF loop to free 100% GPU */
  paused?: boolean;
}

/**
 * Lightweight, Unified 3D Moving Official BJP Lotus Logo Backdrop:
 * - Renders the sculpted two-sided official BJP Lotus emblem + delicate champagne-gold & emerald
 *   orbital rings on BOTH desktop (alongside the 75% Palghar 3D Map) and mobile subpages.
 * - Automatically pauses its WebGL rAF loop when `paused` is true or tab is hidden for maximum
 *   battery life and instant video decoding on the homepage.
 * - Software-WebGL safe (detects SwiftShader/llvmpipe and paces frames with gl.fenceSync).
 */
export const BjpRegionalBackdrop3D: React.FC<BjpRegionalBackdrop3DProps> = ({
  prefersReducedMotion = false,
  paused = false
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef<boolean>(paused);
  const [webglReady, setWebglReady] = useState(true);
  const [lotusMode, setLotusMode] = useState<Backdrop3DMode>(() =>
    typeof window !== 'undefined'
      ? resolveBackdrop3DMode(window.innerWidth)
      : 'desktop-official-lotus'
  );

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let pmremGenerator: THREE.PMREMGenerator | null = null;
    let envTexture: THREE.Texture | null = null;
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    try {
      const probeCanvas = document.createElement('canvas');
      const glProbe =
        probeCanvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
        probeCanvas.getContext('webgl');
      if (!glProbe) {
        setWebglReady(false);
        return;
      }

      const dbg = glProbe.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = dbg
        ? String(glProbe.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
        : '';
      const isSoftwareGl =
        /swiftshader|llvmpipe|softpipe|software|mesa offscreen|angle.*swiftshader/i.test(
          rendererStr
        );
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
      renderer.toneMappingExposure = 1.08;
      // Cap pixelRatio at 1.5 for crisp visuals with ~44% fewer shaded pixels than 2x on Retina screens
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));

      const width = host.clientWidth || window.innerWidth;
      const height = host.clientHeight || window.innerHeight;
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      host.innerHTML = '';
      host.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(34, width / Math.max(1, height), 0.1, 60);
      camera.position.set(0, 0.25, 10.6);
      camera.lookAt(0, 0, 0);

      // Studio IBL via RoomEnvironment (zero external fetches)
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTexture = pmremGenerator.fromScene(roomEnv, 0.04).texture;
      scene.environment = envTexture;
      roomEnv.dispose();

      // Balanced Dual-Sided Studio Rig so both Front (+Z) and Back (-Z) of the rotating 3D BJP Lotus shine vividly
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

      // Single unified Sculpted Two-Sided 3D Official BJP Lotus Logo (used on BOTH Desktop & Mobile!)
      const lotusRoot = new THREE.Group();
      const officialLotus = buildOfficialBjpLotusGroup({
        isSoftwareGl,
        scale: 0.0144,
        vividBackdrop: true
      });
      geometries.push(...officialLotus.geometries);
      materials.push(...officialLotus.materials);
      lotusRoot.add(officialLotus.group);

      // Delicate champagne-gold & emerald orbital halos framing the 3D BJP Lotus
      const rings: THREE.Mesh[] = [];
      [1.26, 1.54].forEach((radius, idx) => {
        const ringGeo = new THREE.TorusGeometry(radius, 0.014, 8, 56);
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
        lotusRoot.add(ring);
        rings.push(ring);
      });
      scene.add(lotusRoot);

      // Responsive placement helper
      let currentMode: Backdrop3DMode = resolveBackdrop3DMode(width);
      let baseX = 0;
      let baseY = 0.08;
      let baseScale = 1;

      const applyResponsivePlacement = (viewportW: number) => {
        const nextMode = resolveBackdrop3DMode(viewportW);
        const placement = computeBackdropPlacement(viewportW, nextMode);
        currentMode = nextMode;
        baseX = placement.x;
        baseY = placement.y;
        baseScale = placement.scale;
        lotusRoot.position.set(baseX, baseY, 0);
        lotusRoot.scale.setScalar(baseScale);
        setLotusMode((prev) => (prev === nextMode ? prev : nextMode));
      };

      // Motion state
      let scrollTarget = 0;
      let scrollCurrent = 0;
      let pointerX = 0;
      let pointerY = 0;
      let elapsed = 0;
      let lastTime = performance.now();

      // Fence-sync pacing for Software WebGL so SwiftShader never stalls Playwright
      let renderBusy = false;
      let renderDirty = false;
      const rawGl = renderer.getContext();

      const afterDraw = (done: () => void) => {
        if (!isSoftwareGl) {
          done();
          return;
        }
        const gl2 = rawGl as WebGL2RenderingContext;
        if (typeof gl2.fenceSync === 'function') {
          const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
          if (sync) {
            gl2.flush();
            const poll = () => {
              if (disposed) {
                gl2.deleteSync(sync);
                return;
              }
              const status = gl2.clientWaitSync(sync, 0, 0);
              if (status === gl2.ALREADY_SIGNALED || status === gl2.CONDITION_SATISFIED) {
                gl2.deleteSync(sync);
                done();
              } else {
                timerId = window.setTimeout(poll, 16);
              }
            };
            timerId = window.setTimeout(poll, 16);
            return;
          }
        }
        timerId = window.setTimeout(done, 48);
      };

      const renderOnce = () => {
        if (disposed || !renderer || !scene || !camera) return;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        if (!prefersReducedMotion) {
          elapsed += dt;
        }
        scrollCurrent += (scrollTarget - scrollCurrent) * (isSoftwareGl ? 1 : 0.08);

        // Smooth 3D rotation & ambient float on both Mobile and Desktop
        const scrollSpin = scrollCurrent * Math.PI * 1.15;
        const isDesktopMode = currentMode === 'desktop-official-lotus';
        const autoSpin = prefersReducedMotion ? 0.3 : elapsed * (isDesktopMode ? 0.36 : 0.44);
        const bobY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.14;

        lotusRoot.rotation.y = autoSpin + scrollSpin + (isDesktopMode ? pointerX * 0.24 : 0);
        lotusRoot.rotation.x =
          0.1 +
          (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.7) * 0.07) +
          (isDesktopMode ? -pointerY * 0.14 : 0);
        lotusRoot.rotation.z = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.55) * 0.04;
        lotusRoot.position.x = baseX + (isDesktopMode ? pointerX * 0.22 : 0);
        lotusRoot.position.y = baseY + bobY - scrollCurrent * 0.28;
        lotusRoot.scale.setScalar(baseScale);

        rings.forEach((ring, idx) => {
          ring.rotation.z =
            (prefersReducedMotion ? 0.4 : elapsed * (idx === 0 ? 0.28 : -0.22)) +
            scrollCurrent * (idx === 0 ? 0.8 : -0.65);
        });

        renderer.render(scene, camera);
      };

      const requestRender = () => {
        if (disposed || !isSoftwareGl || pausedRef.current || document.hidden) return;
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
        if (!pausedRef.current && !document.hidden) {
          renderOnce();
        } else {
          lastTime = performance.now();
        }
        rafId = window.requestAnimationFrame(gpuTick);
      };

      const onScroll = () => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollTarget = Math.min(1, Math.max(0, window.scrollY / docH));
        requestRender();
      };

      const onPointerMove = (e: PointerEvent) => {
        if (isSoftwareGl || e.pointerType !== 'mouse' || pausedRef.current) return;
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

      const onVisibilityChange = () => {
        if (!document.hidden) {
          lastTime = performance.now();
          requestRender();
        }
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
      document.addEventListener('visibilitychange', onVisibilityChange);

      return () => {
        disposed = true;
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVisibilityChange);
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
      className="pointer-events-none fixed inset-0 z-0 opacity-60 md:opacity-85"
    >
      <div ref={containerRef} className="absolute inset-0" />
      {!webglReady && (
        <div className="absolute inset-0 flex items-center justify-center md:justify-end md:pr-14 opacity-85">
          <img
            src="/bjp_logo.svg"
            alt=""
            className={`w-[220px] md:w-[320px] h-auto drop-shadow-[0_18px_30px_rgba(204,73,0,0.22)] ${
              prefersReducedMotion ? '' : 'bjp-map-ambient-float'
            }`}
          />
        </div>
      )}
    </div>
  );
};
