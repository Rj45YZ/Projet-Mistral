import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { DonutVariant } from '../../types';
import { cn } from '../../utils/format';

interface VariantConfig {
  dough: string;
  icing: string;
  topping: 'chips' | 'nuts' | 'cocoa' | 'cookie';
  toppingColor: string;
  drizzle?: string;
}

const variants: Record<DonutVariant, VariantConfig> = {
  'choco-classic': { dough: '#D7A06B', icing: '#351A13', topping: 'chips', toppingColor: '#160A07' },
  'double-chocolate': { dough: '#5A3226', icing: '#24100C', topping: 'chips', toppingColor: '#100705' },
  'caramel-crunch': { dough: '#D7A06B', icing: '#C78B50', topping: 'nuts', toppingColor: '#6B3828', drizzle: '#29150F' },
  'white-choco': { dough: '#E4BE8E', icing: '#FFF0D2', topping: 'chips', toppingColor: '#FFF9F1', drizzle: '#6B3828' },
  'noir-intense': { dough: '#4A271D', icing: '#1B0D09', topping: 'cocoa', toppingColor: '#C78B50' },
  pralinoise: { dough: '#C98E5A', icing: '#8A4B32', topping: 'nuts', toppingColor: '#E8D4B8' },
  'hazelnut-crunch': { dough: '#D7A06B', icing: '#6B3828', topping: 'nuts', toppingColor: '#3B2118' },
  'cookie-cacao': { dough: '#D7A06B', icing: '#29150F', topping: 'cookie', toppingColor: '#E8D4B8' },
};

const createIcingGeometry = () => {
  const geometry = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];
  const segmentsU = 160;
  const segmentsV = 32;
  const radius = 1;
  const tube = 0.42 * 1.045;

  for (let i = 0; i <= segmentsU; i += 1) {
    const u = (i / segmentsU) * Math.PI * 2;
    const start = -0.16 - 0.1 * (0.5 + 0.5 * Math.sin(u * 5));
    const end = Math.PI + 0.16 + 0.1 * (0.5 + 0.5 * Math.cos(u * 4));
    for (let j = 0; j <= segmentsV; j += 1) {
      const v = start + (end - start) * (j / segmentsV);
      const ring = radius + tube * Math.cos(v);
      positions.push(ring * Math.cos(u), ring * Math.sin(u), tube * Math.sin(v));
    }
  }

  for (let i = 0; i < segmentsU; i += 1) {
    for (let j = 0; j < segmentsV; j += 1) {
      const a = i * (segmentsV + 1) + j;
      const b = a + segmentsV + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

interface DonutModelProps {
  variant: DonutVariant;
  autoRotate?: boolean;
  floating?: boolean;
}

const DonutModel = ({ variant, autoRotate = false, floating = false }: DonutModelProps) => {
  const group = useRef<THREE.Group>(null);
  const toppings = useRef<THREE.InstancedMesh>(null);
  const config = variants[variant];
  const icingGeometry = useMemo(() => createIcingGeometry(), []);
  const toppingCount = config.topping === 'cocoa' ? 90 : config.topping === 'nuts' ? 32 : 44;

  useEffect(() => () => icingGeometry.dispose(), [icingGeometry]);

  useLayoutEffect(() => {
    if (!toppings.current) return;
    const dummy = new THREE.Object3D();
    let seed = variant.split('').reduce((value, letter) => value + letter.charCodeAt(0), 0);
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let index = 0; index < toppingCount; index += 1) {
      const u = random() * Math.PI * 2;
      const v = Math.PI / 2 + (random() - 0.5) * 1.25;
      const ring = 1 + 0.445 * Math.cos(v);
      dummy.position.set(ring * Math.cos(u), 0.45 * Math.sin(v), -ring * Math.sin(u));
      dummy.rotation.set(random() * Math.PI, random() * Math.PI, random() * Math.PI);
      const scale = config.topping === 'cocoa' ? 0.7 + random() * 0.8 : 0.75 + random() * 0.55;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      toppings.current.setMatrixAt(index, dummy.matrix);
    }
    toppings.current.instanceMatrix.needsUpdate = true;
  }, [config.topping, toppingCount, variant]);

  useFrame((state, delta) => {
    if (!group.current) return;
    if (autoRotate) group.current.rotation.y += delta * 0.32;
    if (floating) group.current.position.y = Math.sin(state.clock.elapsedTime * 1.35) * 0.075;
  });

  return (
    <group ref={group} rotation={[0.08, 0, -0.04]}>
      <mesh rotation-x={-Math.PI / 2} castShadow receiveShadow>
        <torusGeometry args={[1, 0.42, 48, 128]} />
        <meshStandardMaterial color={config.dough} roughness={0.82} metalness={0} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} castShadow receiveShadow>
        <primitive object={icingGeometry} attach="geometry" />
        <meshPhysicalMaterial
          color={config.icing}
          roughness={0.2}
          metalness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.16}
          side={THREE.DoubleSide}
        />
      </mesh>
      {config.drizzle && (
        <mesh rotation-x={-Math.PI / 2} position-y={0.445}>
          <torusGeometry args={[1, 0.026, 8, 96]} />
          <meshStandardMaterial color={config.drizzle} roughness={0.3} />
        </mesh>
      )}
      <instancedMesh ref={toppings} args={[undefined, undefined, toppingCount]} castShadow>
        {config.topping === 'nuts' ? <dodecahedronGeometry args={[0.075, 0]} /> : config.topping === 'cocoa' ? <sphereGeometry args={[0.026, 6, 6]} /> : <boxGeometry args={config.topping === 'cookie' ? [0.12, 0.045, 0.12] : [0.085, 0.055, 0.15]} />}
        <meshStandardMaterial color={config.toppingColor} roughness={0.55} />
      </instancedMesh>
    </group>
  );
};

export interface DonutCanvasProps {
  variant: DonutVariant;
  animated?: boolean;
  interactive?: boolean;
  className?: string;
  label?: string;
}

export const DonutCanvas = ({ variant, animated = false, interactive = false, className, label = 'Donut au chocolat en 3D' }: DonutCanvasProps) => {
  const active = animated || interactive;
  return (
    <div className={cn('relative h-full w-full', className)} role="img" aria-label={label}>
      <Canvas
        camera={{ position: [0, 3.6, 5.4], fov: 40 }}
        dpr={[1, 1.5]}
        frameloop={active ? 'always' : 'demand'}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[4, 6, 4]} intensity={2.4} color="#FFF9F1" castShadow />
        <directionalLight position={[-4, 2, -4]} intensity={1.1} color="#E8D4B8" />
        <Suspense fallback={null}>
          <Float speed={active ? 1.8 : 0} rotationIntensity={active ? 0.18 : 0} floatIntensity={active ? 0.55 : 0}>
            <DonutModel variant={variant} autoRotate={animated} floating={active} />
          </Float>
          <ContactShadows position={[0, -1.05, 0]} opacity={0.32} scale={8} blur={2.6} far={4} />
        </Suspense>
        {interactive && <OrbitControls enablePan={false} minDistance={4} maxDistance={8} />}
      </Canvas>
    </div>
  );
};
