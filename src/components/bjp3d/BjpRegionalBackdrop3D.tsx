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

      // Sculpted architectural lotus-petal silhouette (100% visible, vivid saffron/gold/emerald)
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
            metalness: 0.18,
            transparent: false,
            opacity: 1
          })
        : new THREE.MeshPhysicalMaterial({
            color: new THREE.Color('#FF801A'),
            emissive: new THREE.Color('#CC4D00'),
            emissiveIntensity: 0.2,
            roughness: 0.28,
            metalness: 0.16,
            clearcoat: 0.45,
            clearcoatRoughness: 0.22,
            transparent: false,
            opacity: 1
          });
      const goldMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#E3A842'),
        emissive: new THREE.Color('#8A5B10'),
        emissiveIntensity: 0.14,
        roughness: 0.28,
        metalness: 0.62,
        transparent: false,
        opacity: 1
      });
      const forestMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#127A4B'),
        emissive: new THREE.Color('#094228'),
        emissiveIntensity: 0.18,
        roughness: 0.36,
        metalness: 0.22,
        transparent: false,
        opacity: 1
      });
      const stamenMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#FFD275'),
        emissive: new THREE.Color('#FF9933'),
        emissiveIntensity: 0.45,
        roughness: 0.22,
        metalness: 0.55
      });
      materials.push(saffronMat, goldMat, forestMat, stamenMat);

      const lotusGroup = new THREE.Group();
      const outerCount = 8;
      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2;
        const pivot = new THREE.Group();
        pivot.rotation.z = angle;
        const mesh = new THREE.Mesh(outerPetalGeo, i % 2 === 0 ? saffronMat : goldMat);
        mesh.rotation.x = 0.22;
        pivot.add(mesh);
        lotusGroup.add(pivot);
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
        lotusGroup.add(pivot);
      }

      // Luminous golden center stamen core
      const coreGeo = new THREE.SphereGeometry(0.46, 20, 16);
      coreGeo.scale(1, 1, 0.58);
      geometries.push(coreGeo);
      const coreMesh = new THREE.Mesh(coreGeo, stamenMat);
      coreMesh.position.z = 0.22;
      lotusGroup.add(coreMesh);

      // Crisp Palghar topographic contour rings framing the motion lotus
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
        rootGroup.add(ring);
      });

      rootGroup.add(lotusGroup);
      setWebglReady(true);

      const clockStart = performance.now();

      const drawOnce = () => {
        if (disposed || !renderer || !scene || !camera) return;
        const elapsed = (performance.now() - clockStart) * 0.001;
        scrollCurrent += (scrollTarget - scrollCurrent) * (isSoftwareGl ? 0.55 : 0.14);
        const idleSpin = isSoftwareGl ? 0.18 : elapsed * 0.22;
        const idleFloat = isSoftwareGl ? 0 : Math.sin(elapsed * 0.75) * 0.18;
        const breathe = isSoftwareGl ? 1 : 1 + Math.sin(elapsed * 0.9) * 0.025;
        lotusGroup.rotation.z = scrollCurrent * 0.52 + pointerX * 0.14 + idleSpin;
        lotusGroup.scale.setScalar(breathe);
        rootGroup.rotation.x =
          0.16 + scrollCurrent * 0.16 + pointerY * 0.08 + Math.cos(elapsed * 0.45) * (isSoftwareGl ? 0 : 0.045);
        rootGroup.rotation.y =
          -0.18 + pointerX * 0.16 + Math.sin(elapsed * 0.35) * (isSoftwareGl ? 0 : 0.09);
        rootGroup.position.y = 0.2 - scrollCurrent * 1.05 + idleFloat;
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

      const applyResponsivePlacement = (w: number) => {
        rootGroup.position.x = w < 768 ? 0.35 : 2.25;
        rootGroup.scale.setScalar(w < 768 ? 0.88 : 1.08);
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
      aria-hidden="true"
      data-testid="backdrop-motion-lotus"
      data-webgl-ready={webglReady ? 'true' : 'false'}
      className="pointer-events-none fixed inset-0 z-0 opacity-100"
    >
      <div ref={containerRef} className="absolute inset-0" />
      {!webglReady && (
        <div className="absolute inset-0 flex items-center justify-end pr-4 sm:pr-14 opacity-100">
          <svg
            viewBox="0 0 240 240"
            className={`w-[260px] sm:w-[420px] h-auto ${prefersReducedMotion ? '' : 'animate-[spin_42s_linear_infinite]'}`}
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
        </div>
      )}
    </div>
  );
};
