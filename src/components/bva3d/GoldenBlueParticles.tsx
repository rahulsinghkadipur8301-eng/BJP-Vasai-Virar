import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface GoldenBlueParticlesProps {
  particleCount: number;
  particlesGroupRef: React.RefObject<THREE.Group | null>;
  pointsMaterialRef: React.MutableRefObject<THREE.ShaderMaterial | null>;
}

const PARTICLE_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aTint;
  varying float vTint;
  varying float vAlpha;
  uniform float uTime;
  uniform float uScroll;
  uniform float uIntensity;

  void main() {
    vTint = aTint;
    vec3 pos = position;
    pos.y += sin(uTime * 0.42 + aPhase + uScroll * 4.5) * 0.16;
    pos.x += cos(uTime * 0.34 + aPhase * 1.2) * 0.12;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(aScale * (185.0 / max(-mvPos.z, 1.8)), 2.0, 12.5);
    vAlpha = (0.3 + 0.35 * sin(uTime * 1.1 + aPhase)) * uIntensity;
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  varying float vTint;
  varying float vAlpha;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float glow = smoothstep(0.5, 0.06, dist);
    vec3 saffron = vec3(1.0, 0.42, 0.0);
    vec3 lotusGreen = vec3(0.075, 0.533, 0.031);
    vec3 heritageGold = vec3(0.831, 0.627, 0.0);

    vec3 baseCol = mix(lotusGreen, saffron, smoothstep(0.2, 0.72, vTint));
    vec3 col = mix(baseCol, heritageGold, smoothstep(0.76, 1.0, vTint) * 0.7);

    gl_FragColor = vec4(col, clamp(glow * vAlpha * 0.52, 0.0, 0.48));
  }
`;

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export const GoldenBlueParticles: React.FC<GoldenBlueParticlesProps> = ({
  particleCount,
  particlesGroupRef,
  pointsMaterialRef
}) => {
  const { pointsGeo, pointsMat } = useMemo(() => {
    const count = Math.max(particleCount, 0);
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const tints = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (seededUnit(i * 3 + 1) - 0.5) * 14.5;
      positions[i * 3 + 1] = (seededUnit(i * 3 + 2) - 0.5) * 7.8;
      positions[i * 3 + 2] = -0.8 - seededUnit(i * 3 + 3) * 4.8;
      scales[i] = 0.24 + seededUnit(i * 5 + 7) * 0.52;
      phases[i] = seededUnit(i * 7 + 11) * Math.PI * 2;
      tints[i] = seededUnit(i * 11 + 13);
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    pGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    pGeo.setAttribute('aTint', new THREE.BufferAttribute(tints, 1));

    const pMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uIntensity: { value: 0.68 }
      },
      transparent: true,
      depthWrite: false
    });

    return { pointsGeo: pGeo, pointsMat: pMat };
  }, [particleCount]);

  useEffect(() => {
    pointsMaterialRef.current = pointsMat;
    return () => {
      pointsMaterialRef.current = null;
      pointsGeo.dispose();
      pointsMat.dispose();
    };
  }, [pointsGeo, pointsMat, pointsMaterialRef]);

  return (
    <group ref={particlesGroupRef} name="BJP_SaffronGreenParticles">
      {particleCount > 0 && <points geometry={pointsGeo} material={pointsMat} />}
    </group>
  );
};
