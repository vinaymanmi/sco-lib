import { Component, Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, RoundedBox } from '@react-three/drei';
import { Atom, Compass, GraduationCap, Sigma } from 'lucide-react';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const StaticEducationalFallback = () => (
  <div className="relative flex h-full w-full items-center justify-center rounded-3xl border border-white/60 bg-gradient-to-br from-indigo-50/90 via-cyan-50/80 to-amber-50/80 p-8 shadow-glass backdrop-blur-xl">
    <div className="flex flex-col items-center text-center">
      <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 via-brand-500 to-cyan-500 text-white shadow-glow">
        <GraduationCap className="h-12 w-12" />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-cyan-700 shadow-sm">
          <Atom className="h-3.5 w-3.5" /> Science
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-amber-700 shadow-sm">
          <Sigma className="h-3.5 w-3.5" /> Math
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-sm">
          <Compass className="h-3.5 w-3.5" /> Geography
        </span>
      </div>
    </div>
  </div>
);

const BookStack = ({ position = [0, -0.45, 0] }) => (
  <Float speed={1.7} rotationIntensity={0.22} floatIntensity={0.38}>
    <group position={position} rotation={[0.12, -0.35, 0.03]}>
      <group position={[0, -0.32, 0]}>
        <RoundedBox args={[1.65, 0.28, 1.2]} radius={0.05} smoothness={4}>
          <meshStandardMaterial color="#4f46e5" roughness={0.3} metalness={0.1} />
        </RoundedBox>
        <mesh position={[0.04, 0, 0]}>
          <boxGeometry args={[1.52, 0.21, 1.12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.8} />
        </mesh>
      </group>
      <group position={[-0.08, 0, 0.04]} rotation={[0, 0.14, 0]}>
        <RoundedBox args={[1.5, 0.26, 1.1]} radius={0.05} smoothness={4}>
          <meshStandardMaterial color="#06b6d4" roughness={0.3} metalness={0.1} />
        </RoundedBox>
        <mesh position={[0.04, 0, 0]}>
          <boxGeometry args={[1.38, 0.19, 1.02]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.8} />
        </mesh>
      </group>
      <group position={[0.05, 0.3, -0.02]} rotation={[0, -0.1, 0]}>
        <RoundedBox args={[1.36, 0.24, 1.0]} radius={0.05} smoothness={4}>
          <meshStandardMaterial color="#f59e0b" roughness={0.3} metalness={0.1} />
        </RoundedBox>
        <mesh position={[0.04, 0, 0]}>
          <boxGeometry args={[1.25, 0.18, 0.92]} />
          <meshStandardMaterial color="#fffbeb" roughness={0.8} />
        </mesh>
      </group>
    </group>
  </Float>
);

const GraduationCapModel = ({ position = [0.1, 0.72, 0.1] }) => (
  <Float speed={2.1} rotationIntensity={0.3} floatIntensity={0.5}>
    <group position={position} rotation={[0.18, 0.4, -0.1]}>
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.38, 0.44, 0.25, 24]} />
        <meshStandardMaterial color="#1e1b4b" roughness={0.4} metalness={0.18} />
      </mesh>
      <RoundedBox args={[1.08, 0.08, 1.08]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.22} />
      </RoundedBox>
      <mesh position={[0, 0.06, 0]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.2} metalness={0.7} />
      </mesh>
      <mesh position={[0.48, -0.16, 0.28]} rotation={[0, 0, -0.25]}>
        <cylinderGeometry args={[0.025, 0.045, 0.42, 12]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.25} metalness={0.5} />
      </mesh>
    </group>
  </Float>
);

const HeroAtom = ({ position = [1.45, 0.75, -0.1] }) => {
  const atomRef = useRef(null);
  useFrame(({ clock }) => {
    if (atomRef.current) {
      atomRef.current.rotation.y = clock.getElapsedTime() * 0.7;
      atomRef.current.rotation.z = clock.getElapsedTime() * 0.35;
    }
  });

  return (
    <Float speed={2.0} floatIntensity={0.55}>
      <group ref={atomRef} position={position} scale={0.52}>
        <mesh>
          <sphereGeometry args={[0.28, 20, 20]} />
          <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.45} />
        </mesh>
        <mesh>
          <torusGeometry args={[1.0, 0.04, 12, 48]} />
          <meshStandardMaterial color="#6366f1" />
        </mesh>
        <mesh rotation={[Math.PI / 2.5, Math.PI / 4, 0]}>
          <torusGeometry args={[1.0, 0.04, 12, 48]} />
          <meshStandardMaterial color="#10b981" />
        </mesh>
        <mesh rotation={[-Math.PI / 2.5, Math.PI / 4, 0]}>
          <torusGeometry args={[1.0, 0.04, 12, 48]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      </group>
    </Float>
  );
};

const HeroGlobe = ({ position = [-1.45, 0.42, -0.15] }) => {
  const globeRef = useRef(null);
  useFrame((_, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.45}>
      <group position={position} rotation={[0.16, 0, -0.18]}>
        <group ref={globeRef}>
          <mesh>
            <sphereGeometry args={[0.48, 24, 24]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.35} metalness={0.12} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.505, 12, 10]} />
            <meshStandardMaterial color="#34d399" wireframe transparent opacity={0.65} />
          </mesh>
        </group>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.6, 0.032, 12, 48, Math.PI * 1.45]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.25} metalness={0.5} />
        </mesh>
        <mesh position={[0, -0.62, 0]}>
          <cylinderGeometry args={[0.24, 0.32, 0.09, 20]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.3} />
        </mesh>
      </group>
    </Float>
  );
};

const HeroMathPoly = ({ position = [1.4, -0.45, 0.25] }) => {
  const polyRef = useRef(null);
  useFrame(({ clock }) => {
    if (polyRef.current) {
      polyRef.current.rotation.x = clock.getElapsedTime() * 0.45;
      polyRef.current.rotation.y = clock.getElapsedTime() * 0.6;
    }
  });

  return (
    <Float speed={2.2} floatIntensity={0.5}>
      <group position={position}>
        <mesh ref={polyRef}>
          <icosahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial color="#ec4899" roughness={0.28} metalness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.56, 0.025, 12, 40]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      </group>
    </Float>
  );
};

const EducationalScene = () => (
  <>
    <ambientLight intensity={0.9} />
    <directionalLight position={[5, 6, 5]} intensity={1.35} color="#ffffff" />
    <directionalLight position={[-4, -2, -3]} intensity={0.6} color="#a5f3fc" />
    <pointLight position={[0, 3, 2]} intensity={0.6} color="#fde68a" />

    <group position={[0, -0.05, 0]} scale={0.95}>
      <BookStack />
      <GraduationCapModel />
      <HeroGlobe />
      <HeroAtom />
      <HeroMathPoly />
    </group>

    <OrbitControls
      enableZoom={false}
      enablePan={false}
      autoRotate
      autoRotateSpeed={0.85}
      maxPolarAngle={Math.PI / 1.85}
      minPolarAngle={Math.PI / 3}
    />
  </>
);

export const Hero3DScene = () => {
  return (
    <div className="relative h-[330px] w-full sm:h-[390px] lg:h-[440px]">
      <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-indigo-400/30 via-cyan-300/30 to-amber-300/30 blur-3xl" />
      <WebGLErrorBoundary fallback={<StaticEducationalFallback />}>
        <Suspense fallback={<StaticEducationalFallback />}>
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 0.55, 4.7], fov: 42 }}
            gl={{ antialias: true, alpha: true }}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          >
            <EducationalScene />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>
      <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/70 bg-white/80 px-3.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-200">
        <span>Drag 3D Scene • Science • Math • Geography</span>
      </div>
    </div>
  );
};

export default Hero3DScene;
