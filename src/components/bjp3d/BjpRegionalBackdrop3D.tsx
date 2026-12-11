import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface BjpRegionalBackdrop3DProps {
  prefersReducedMotion?: boolean;
}

/**
 * Lightweight, software-WebGL-guarded procedural Three.js architectural backdrop.
 * Sculpted regional lotus petals + Palghar coastal contour rings rendered on-demand
 * via scroll/resize/pointer events (zero continuous rAF spin on software WebGL).
 */
export const BjpRegionalBackdrop3D: React.FC<BjpRegionalBackdrop3DProps> = ({
  prefersReducedMotion = false
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState<boolean>(false);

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
    let needsRender = true;
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let pointerX = 0;
    let pointerY = 0;
    let isSoftwareGl = false;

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
      isSoftwareGl = /SwiftShader|llvmpipe|Software|Basic Render/i.test(rendererStr);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'low-power',
        preserveDrawingBuffer: false
      });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 1.75));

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
      camera.position.set(0, 0.35, 11.2);
      camera.lookAt(0, 0, 0);

      // Clean studio IBL via RoomEnvironment (no external HDR network calls)
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTexture = pmremGenerator.fromScene(roomEnv, 0.04).texture;
      scene.environment = envTexture;
      roomEnv.dispose();

      // Warm morning key light + cool green fill
      const hemi = new THREE.HemisphereLight(0xfffaf0, 0xd9e8df, 1.05);
      scene.add(hemi);
      const key = new THREE.DirectionalLight(0xffe7c7, 1.35);
      key.position.set(5, 7, 6);
      scene.add(key);

      const rootGroup = new THREE.Group();
      rootGroup.position.set(2.35, 0.25, 0);
      scene.add(rootGroup);

      // Sculpted architectural lotus-petal silhouette (abstract geometric interpretation, never altering official BJP emblem)
      const createPetalShape = (w: number, h: number) => {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.bezierCurveTo(w * 0.72, h * 0.22, w * 0.92, h * 0.68, 0, h);
        shape.bezierCurveTo(-w * 0.92, h * 0.68, -w * 0.72, h * 0.22, 0, 0);
        return shape;
      };

      const outerPetalGeo = new THREE.ExtrudeGeometry(createPetalShape(0.68, 2.05), {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        bevelSegments: 2,
        curveSegments: 14
      });
      outerPetalGeo.translate(0, 0.32, -0.03);
      geometries.push(outerPetalGeo);

      const innerPetalGeo = new THREE.ExtrudeGeometry(createPetalShape(0.46, 1.48), {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.018,
        bevelSegments: 2,
        curveSegments: 12
      });
      innerPetalGeo.translate(0, 0.24, -0.025);
      geometries.push(innerPetalGeo);

      const saffronMat = isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: new THREE.Color('#E36B14'),
            roughness: 0.4,
            metalness: 0.16,
            transparent: true,
            opacity: 0.28
          })
        : new THREE.MeshPhysicalMaterial({
            color: new THREE.Color('#E8741A'),
            roughness: 0.34,
            metalness: 0.14,
            transmission: 0.1,
            transparent: true,
            opacity: 0.28
          });
      const goldMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#C89E5E'),
        roughness: 0.32,
        metalness: 0.62,
        transparent: true,
        opacity: 0.3
      });
      const forestMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#0E5E38'),
        roughness: 0.44,
        metalness: 0.22,
        transparent: true,
        opacity: 0.24
      });
      materials.push(saffronMat, goldMat, forestMat);

      const lotusGroup = new THREE.Group();
      const outerCount = 8;
      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2;
        const pivot = new THREE.Group();
        pivot.rotation.z = angle;
        const mesh = new THREE.Mesh(outerPetalGeo, i % 2 === 0 ? saffronMat : goldMat);
        mesh.rotation.x = 0.24;
        pivot.add(mesh);
        lotusGroup.add(pivot);
      }

      const innerCount = 8;
      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2 + Math.PI / innerCount;
        const pivot = new THREE.Group();
        pivot.rotation.z = angle;
        const mesh = new THREE.Mesh(innerPetalGeo, forestMat);
        mesh.rotation.x = 0.42;
        mesh.position.z = 0.14;
        pivot.add(mesh);
        lotusGroup.add(pivot);
      }

      // Delicate Palghar topographic contour rings
      const contourRadii = [2.65, 3.25, 3.92];
      contourRadii.forEach((radius, idx) => {
        const ringGeo = new THREE.TorusGeometry(radius, 0.012, 8, 72);
        geometries.push(ringGeo);
        const ringMat = new THREE.MeshStandardMaterial({
          color: idx === 1 ? '#174F3B' : '#C7A36C',
          roughness: 0.42,
          metalness: 0.45,
          transparent: true,
          opacity: idx === 0 ? 0.26 : 0.16
        });
        materials.push(ringMat);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = 0.32 + idx * 0.08;
        ring.rotation.y = -0.18 + idx * 0.12;
        rootGroup.add(ring);
      });

      rootGroup.add(lotusGroup);
      setWebglReady(true);

      const clockStart = performance.now();

      const drawOnce = () => {
        if (disposed || !renderer || !scene || !camera) return;
        const elapsed = (performance.now() - clockStart) * 0.001;
        scrollCurrent += (scrollTarget - scrollCurrent) * (isSoftwareGl ? 0.55 : 0.14);
        const idleSpin = isSoftwareGl ? 0 : elapsed * 0.16;
        const idleFloat = isSoftwareGl ? 0 : Math.sin(elapsed * 0.65) * 0.16;
        lotusGroup.rotation.z = scrollCurrent * 0.48 + pointerX * 0.12 + idleSpin;
        rootGroup.rotation.x = 0.14 + scrollCurrent * 0.16 + pointerY * 0.08 + Math.cos(elapsed * 0.45) * (isSoftwareGl ? 0 : 0.04);
        rootGroup.rotation.y = -0.18 + pointerX * 0.16 + Math.sin(elapsed * 0.35) * (isSoftwareGl ? 0 : 0.08);
        rootGroup.position.y = 0.25 - scrollCurrent * 1.15 + idleFloat;
        renderer.render(scene, camera);

        if (!isSoftwareGl) {
          rafId = window.requestAnimationFrame(drawOnce);
        } else {
          needsRender = false;
        }
      };

      const requestRender = () => {
        if (disposed) return;
        if (isSoftwareGl) {
          if (timerId) window.clearTimeout(timerId);
          timerId = window.setTimeout(() => {
            if (!disposed) drawOnce();
          }, 90);
          return;
        }
        if (!needsRender) {
          needsRender = true;
          rafId = window.requestAnimationFrame(drawOnce);
        }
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
        requestRender();
      };

      const onResize = () => {
        if (disposed || !renderer || !camera || !host) return;
        const w = host.clientWidth || window.innerWidth;
        const h = host.clientHeight || window.innerHeight;
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        rootGroup.position.x = w < 768 ? 0.55 : 2.35;
        requestRender();
      };

      rootGroup.position.x = width < 768 ? 0.55 : 2.35;
      drawOnce();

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
      ref={containerRef}
      aria-hidden="true"
      data-webgl-ready={webglReady ? 'true' : 'false'}
      className="pointer-events-none fixed inset-0 z-0 opacity-75"
    />
  );
};
