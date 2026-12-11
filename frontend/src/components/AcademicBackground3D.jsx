import { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

class BgWebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

/**
 * SCIENCE: Animated 3D Bohr Atom with glowing nucleus and 3 orbiting electrons
 */
const ScienceAtom = ({ position = [-4.2, 2.1, -2.5], scale = 0.85 }) => {
  const atomRef = useRef(null);
  const e1 = useRef(null);
  const e2 = useRef(null);
  const e3 = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (atomRef.current) {
      atomRef.current.rotation.y = t * 0.22;
      atomRef.current.rotation.x = Math.sin(t * 0.3) * 0.15;
    }
    if (e1.current) {
      e1.current.position.set(Math.cos(t * 1.8) * 1.15, Math.sin(t * 1.8) * 1.15, 0);
    }
    if (e2.current) {
      e2.current.position.set(Math.cos(t * 1.5 + 2) * 1.15, 0, Math.sin(t * 1.5 + 2) * 1.15);
    }
    if (e3.current) {
      e3.current.position.set(0, Math.cos(t * 1.7 + 4) * 1.15, Math.sin(t * 1.7 + 4) * 1.15);
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.5}>
      <group ref={atomRef} position={position} scale={scale}>
        {/* Nucleus */}
        <mesh>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial
            color="#6366f1"
            emissive="#4f46e5"
            emissiveIntensity={0.35}
            roughness={0.25}
          />
        </mesh>

        {/* Orbit Ring 1 (Z plane) */}
        <mesh>
          <torusGeometry args={[1.15, 0.022, 12, 64]} />
          <meshStandardMaterial color="#06b6d4" transparent opacity={0.55} roughness={0.3} />
        </mesh>
        <mesh ref={e1}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.6} />
        </mesh>

        {/* Orbit Ring 2 (Tilted) */}
        <group rotation={[Math.PI / 3, Math.PI / 5, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.15, 0.022, 12, 64]} />
            <meshStandardMaterial color="#8b5cf6" transparent opacity={0.55} roughness={0.3} />
          </mesh>
          <mesh ref={e2}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#a78bfa" emissive="#8b5cf6" emissiveIntensity={0.6} />
          </mesh>
        </group>

        {/* Orbit Ring 3 (Cross Tilted) */}
        <group rotation={[-Math.PI / 4, 0, Math.PI / 3]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[1.15, 0.022, 12, 64]} />
            <meshStandardMaterial color="#10b981" transparent opacity={0.55} roughness={0.3} />
          </mesh>
          <mesh ref={e3}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={0.6} />
          </mesh>
        </group>
      </group>
    </Float>
  );
};

/**
 * SCIENCE: Floating DNA Helix / Molecular Chain
 */
const ScienceDnaHelix = ({ position = [4.6, -2.1, -3.4], scale = 0.75 }) => {
  const dnaRef = useRef(null);

  useFrame(({ clock }) => {
    if (dnaRef.current) {
      dnaRef.current.rotation.y = clock.getElapsedTime() * 0.4;
    }
  });

  const rungs = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2];

  return (
    <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.4}>
      <group ref={dnaRef} position={position} rotation={[0.2, 0, 0.35]} scale={scale}>
        {rungs.map((y, idx) => {
          const angle = idx * 0.65;
          const x = Math.cos(angle) * 0.45;
          const z = Math.sin(angle) * 0.45;
          return (
            <group key={y} position={[0, y, 0]}>
              <mesh position={[x, 0, z]}>
                <sphereGeometry args={[0.1, 14, 14]} />
                <meshStandardMaterial color="#10b981" roughness={0.3} />
              </mesh>
              <mesh position={[-x, 0, -z]}>
                <sphereGeometry args={[0.1, 14, 14]} />
                <meshStandardMaterial color="#0ea5e9" roughness={0.3} />
              </mesh>
              <mesh rotation={[0, -angle, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.025, 0.9, 8]} />
                <meshStandardMaterial color="#cbd5e1" transparent opacity={0.65} />
              </mesh>
            </group>
          );
        })}
      </group>
    </Float>
  );
};

/**
 * MATH: Rotating Polyhedra, TorusKnot & Geometric Rings
 */
const MathGeometryCluster = ({ position = [-4.4, -2.0, -3.2], scale = 0.8 }) => {
  const polyRef = useRef(null);
  const ringRef = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (polyRef.current) {
      polyRef.current.rotation.x = t * 0.25;
      polyRef.current.rotation.y = t * 0.35;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.28;
      ringRef.current.rotation.x = Math.sin(t * 0.4) * 0.3;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.55}>
      <group position={position} scale={scale}>
        {/* Wireframe + Solid Icosahedron */}
        <mesh ref={polyRef}>
          <icosahedronGeometry args={[0.82, 0]} />
          <meshStandardMaterial
            color="#f59e0b"
            wireframe
            transparent
            opacity={0.75}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#fb7185" roughness={0.3} metalness={0.2} />
        </mesh>
        {/* Golden Geometric Ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.18, 0.025, 12, 48]} />
          <meshStandardMaterial color="#6366f1" transparent opacity={0.45} />
        </mesh>
      </group>
    </Float>
  );
};

/**
 * MATH: Floating TorusKnot Topology Shape
 */
const MathTorusKnot = ({ position = [0.4, 2.7, -4.5], scale = 0.55 }) => {
  const knotRef = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (knotRef.current) {
      knotRef.current.rotation.x = t * 0.22;
      knotRef.current.rotation.y = t * 0.3;
    }
  });

  return (
    <Float speed={1.3} floatIntensity={0.45}>
      <mesh ref={knotRef} position={position} scale={scale}>
        <torusKnotGeometry args={[0.8, 0.22, 72, 12]} />
        <meshStandardMaterial
          color="#8b5cf6"
          wireframe
          transparent
          opacity={0.45}
        />
      </mesh>
    </Float>
  );
};

/**
 * GEOGRAPHY: Rotating Earth Globe with Latitude/Longitude Wireframe & Orbiting Satellite
 */
const GeographyGlobe = ({ position = [4.4, 2.0, -2.6], scale = 0.9 }) => {
  const globeRef = useRef(null);
  const satRef = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (globeRef.current) {
      globeRef.current.rotation.y = t * 0.28;
    }
    if (satRef.current) {
      satRef.current.position.set(
        Math.cos(t * 1.1) * 1.35,
        Math.sin(t * 1.1) * 0.35,
        Math.sin(t * 1.1) * 1.35
      );
    }
  });

  return (
    <Float speed={1.3} rotationIntensity={0.18} floatIntensity={0.45}>
      <group position={position} rotation={[0.18, 0, -0.2]} scale={scale}>
        <group ref={globeRef}>
          {/* Ocean Sphere */}
          <mesh>
            <sphereGeometry args={[0.85, 28, 28]} />
            <meshStandardMaterial
              color="#0ea5e9"
              roughness={0.45}
              metalness={0.08}
              transparent
              opacity={0.78}
            />
          </mesh>
          {/* Lat/Long Coordinate Grid */}
          <mesh>
            <sphereGeometry args={[0.875, 14, 10]} />
            <meshStandardMaterial
              color="#34d399"
              wireframe
              transparent
              opacity={0.55}
            />
          </mesh>
        </group>

        {/* Orbital Ring & Satellite */}
        <mesh rotation={[Math.PI / 2.3, 0.2, 0]}>
          <torusGeometry args={[1.35, 0.018, 10, 64]} />
          <meshStandardMaterial color="#f59e0b" transparent opacity={0.5} />
        </mesh>
        <mesh ref={satRef}>
          <sphereGeometry args={[0.09, 14, 14]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.5} />
        </mesh>
      </group>
    </Float>
  );
};

const AmbientScene = () => {
  const groupRef = useRef(null);

  useFrame(({ pointer }) => {
    if (groupRef.current) {
      // Gentle mouse parallax
      groupRef.current.position.x += (pointer.x * 0.35 - groupRef.current.position.x) * 0.03;
      groupRef.current.position.y += (pointer.y * 0.25 - groupRef.current.position.y) * 0.03;
    }
  });

  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight position={[6, 8, 5]} intensity={1.1} color="#ffffff" />
      <directionalLight position={[-6, -4, -3]} intensity={0.6} color="#a5f3fc" />

      <group ref={groupRef}>
        <ScienceAtom />
        <ScienceDnaHelix />
        <MathGeometryCluster />
        <MathTorusKnot />
        <GeographyGlobe />
      </group>
    </>
  );
};

export const AcademicBackground3D = () => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) setReducedMotion(true);
  }, []);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-65"
    >
      <div className="aurora-bg absolute inset-0 animate-aurora-slow" />
      <BgWebGLErrorBoundary>
        <Suspense fallback={null}>
          <Canvas
            dpr={[1, 1.4]}
            camera={{ position: [0, 0, 7.5], fov: 48 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
            className="h-full w-full"
          >
            <AmbientScene />
          </Canvas>
        </Suspense>
      </BgWebGLErrorBoundary>
    </div>
  );
};

export default AcademicBackground3D;
