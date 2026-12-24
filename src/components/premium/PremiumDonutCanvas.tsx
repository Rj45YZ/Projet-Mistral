import { ContactShadows, Float, OrbitControls, useGLTF } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { getPremiumFlavor } from '../../data/premium';
import type { PremiumFlavor, PremiumVariant } from '../../data/premium';
import { useWebGLSupport } from '../../hooks/useWebGLSupport';
import { cn } from '../../utils/format';
import { DonutErrorBoundary } from '../products/DonutErrorBoundary';
import { PremiumDonutFallback } from './PremiumDonutFallback';

interface PremiumModelProps {
  scene: THREE.Object3D;
  flavor: PremiumFlavor;
  animated: boolean;
  interactive: boolean;
  glazeProgress: number;
}

const PremiumModel = ({ scene, flavor, animated, interactive, glazeProgress }: PremiumModelProps) => {
  const model = useMemo(() => scene.clone(true), [scene]);
  const group = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    const progress = THREE.MathUtils.clamp(glazeProgress, 0, 1);
    const icing = model.getObjectByName('Glaçage_independant');
    const bubbles = model.getObjectByName('Microbulles_du_glaçage');
    const toppings = model.getObjectByName('Toppings_geometriques');
    const drizzle = model.getObjectByName('Filet_de_caramel');
    if (icing) {
      icing.visible = progress > 0.01;
      icing.scale.y = Math.max(progress, 0.001);
      icing.position.y = (progress - 1) * 0.32;
    }
    if (bubbles) bubbles.visible = progress > 0.82;
    if (toppings) toppings.visible = progress > 0.72;
    if (drizzle) drizzle.visible = progress > 0.86;
  }, [glazeProgress, model]);

  useFrame((state, delta) => {
    if (!group.current) return;
    if (animated) {
      group.current.rotation.y += delta * 0.28;
      group.current.position.y = Math.sin(state.clock.elapsedTime * 1.25) * 0.075;
    }
    if (animated || interactive) {
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.1, 0.04);
      group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, state.pointer.x * 0.12, 0.04);
    }
  });

  return (
    <group ref={group} rotation={[0.08, 0, -0.04]} name={flavor.slug}>
      <primitive object={model} />
    </group>
  );
};

interface IngredientItem {
  x: number;
  y: number;
  z: number;
  scale: number;
  color: string;
  shape: 'box' | 'chunk' | 'sphere';
  phase: number;
}

interface IngredientFieldProps {
  flavor: PremiumFlavor;
  enabled: boolean;
}

const IngredientField = ({ flavor, enabled }: IngredientFieldProps) => {
  const group = useRef<THREE.Group>(null);
  const items = useMemo<IngredientItem[]>(() => {
    if (!enabled) return [];
    let seed = flavor.slug.split('').reduce((value, letter) => value + letter.charCodeAt(0), 0);
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    const colors = [flavor.icing, flavor.accent, flavor.dough, '#FFF9F1'];
    const shape = flavor.slug === 'strawberry-dream' || flavor.slug === 'cookies-cream' ? 'box' : flavor.slug === 'blueberry-fantasy' ? 'sphere' : 'chunk';
    return Array.from({ length: 18 }, () => {
      const angle = random() * Math.PI * 2;
      const radius = 1.45 + random() * 1.35;
      return {
        x: Math.cos(angle) * radius,
        y: (random() - 0.5) * 2.4,
        z: Math.sin(angle) * radius,
        scale: 0.65 + random() * 0.75,
        color: colors[Math.floor(random() * colors.length)],
        shape,
        phase: random() * Math.PI * 2,
      };
    });
  }, [enabled, flavor]);

  useFrame((state, delta) => {
    if (!enabled || !group.current) return;
    group.current.rotation.y += delta * 0.08;
    group.current.children.forEach((child, index) => {
      const item = items[index];
      if (item) child.position.y = item.y + Math.sin(state.clock.elapsedTime * 1.1 + item.phase) * 0.13;
    });
  });

  if (!enabled) return null;

  return (
    <group ref={group} name="Ingredients_en_orbite">
      {items.map((item, index) => (
        <mesh
          key={`${item.phase}-${index}`}
          position={[item.x, item.y, item.z]}
          rotation={[item.phase, item.phase * 0.7, item.phase * 0.4]}
          scale={item.scale}
        >
          {item.shape === 'box' ? <boxGeometry args={[0.045, 0.045, 0.15]} /> : item.shape === 'chunk' ? <dodecahedronGeometry args={[0.07, 0]} /> : <sphereGeometry args={[0.06, 8, 6]} />}
          <meshStandardMaterial color={item.color} roughness={0.48} />
        </mesh>
      ))}
    </group>
  );
};

const CameraRig = ({ distance, enabled }: { distance: number; enabled: boolean }) => {
  const { camera } = useThree();
  useFrame(() => {
    if (!enabled) return;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, distance * 0.55, 0.08);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, distance * 0.83, 0.08);
    camera.lookAt(0, 0, 0);
  });
  return null;
};

interface PremiumSceneProps {
  flavor: PremiumFlavor;
  scene: THREE.Object3D;
  animated: boolean;
  interactive: boolean;
  showIngredients: boolean;
  cameraDistance: number;
  glazeProgress: number;
}

const PremiumScene = ({ flavor, scene, animated, interactive, showIngredients, cameraDistance, glazeProgress }: PremiumSceneProps) => (
  <>
    <ambientLight intensity={1.05} />
    <directionalLight position={[4, 6, 4]} intensity={2.5} color="#FFF9F1" castShadow />
    <directionalLight position={[-4, 2, -4]} intensity={1.15} color={flavor.background} />
    <directionalLight position={[0, 4, -5]} intensity={0.8} color="#FFFFFF" />
    <CameraRig distance={cameraDistance} enabled={!interactive} />
    <Float speed={animated ? 1.7 : 0} rotationIntensity={animated ? 0.16 : 0} floatIntensity={animated ? 0.5 : 0}>
      <PremiumModel
        scene={scene}
        flavor={flavor}
        animated={animated}
        interactive={interactive}
        glazeProgress={glazeProgress}
      />
      <IngredientField flavor={flavor} enabled={animated && showIngredients} />
    </Float>
    <ContactShadows position={[0, -1.05, 0]} opacity={0.3} scale={8} blur={2.6} far={4} />
    {interactive && <OrbitControls enablePan={false} enableDamping minDistance={4} maxDistance={8} />}
  </>
);

type PremiumGLTFCanvasProps = Omit<PremiumSceneProps, 'scene'> & { variant: PremiumVariant };

const PremiumGLTFCanvas = ({ variant, flavor, animated: animatedProp, interactive, showIngredients, cameraDistance, glazeProgress }: PremiumGLTFCanvasProps) => {
  const { scene } = useGLTF(`/models/donuts/${variant}.glb`);
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animated = animatedProp && !reduceMotion;
  const cameraPosition: [number, number, number] = [0, cameraDistance * 0.55, cameraDistance * 0.83];

  return (
    <Canvas
      camera={{ position: cameraPosition, fov: 40 }}
      dpr={[1, 1.5]}
      frameloop={animated || interactive || glazeProgress < 1 ? 'always' : 'demand'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.AgXToneMapping;
        gl.toneMappingExposure = 1.12;
      }}
    >
      <PremiumScene
        flavor={flavor}
        scene={scene}
        animated={animated}
        interactive={interactive}
        showIngredients={showIngredients}
        cameraDistance={cameraDistance}
        glazeProgress={glazeProgress}
      />
    </Canvas>
  );
};

export interface PremiumDonutCanvasProps {
  variant: PremiumVariant;
  animated?: boolean;
  interactive?: boolean;
  showIngredients?: boolean;
  cameraDistance?: number;
  glazeProgress?: number;
  className?: string;
  label?: string;
}

const PremiumLoading = () => (
  <div className="flex h-full w-full items-center justify-center" role="status">
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-chocolate-black/15 border-t-chocolate-black" />
    <span className="sr-only">Chargement du donut 3D</span>
  </div>
);

export const PremiumDonutCanvas = ({
  variant,
  animated = false,
  interactive = false,
  showIngredients = true,
  cameraDistance = 6.5,
  glazeProgress = 1,
  className,
  label,
}: PremiumDonutCanvasProps) => {
  const webglAvailable = useWebGLSupport();
  const flavor = getPremiumFlavor(variant);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const fallback = <PremiumDonutFallback variant={variant} className={className} label={label ?? flavor.name} />;

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    if (!('IntersectionObserver' in window)) {
      setIsNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setIsNearViewport(entry.isIntersecting), { rootMargin: '500px 0px', threshold: 0.01 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (!webglAvailable) return fallback;

  return (
    <DonutErrorBoundary key={variant} fallback={fallback}>
      <div ref={containerRef} className={cn('relative h-full w-full', className)} role="img" aria-label={label ?? `${flavor.name} — modèle 3D de démonstration`}>
        {isNearViewport ? (
          <Suspense fallback={<PremiumLoading />}>
            <PremiumGLTFCanvas
              variant={variant}
              flavor={flavor}
              animated={animated}
              interactive={interactive}
              showIngredients={showIngredients}
              cameraDistance={cameraDistance}
              glazeProgress={glazeProgress}
            />
          </Suspense>
        ) : <div className="h-full w-full" aria-hidden="true" />}
      </div>
    </DonutErrorBoundary>
  );
};
