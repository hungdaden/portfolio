import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Common cartoon material for consistency
const cartoonMaterial = (color, emissive = '#000000', emissiveIntensity = 0) => (
  <meshToonMaterial color={color} emissive={emissive} emissiveIntensity={emissiveIntensity} />
);

// 1. Toeic Tracker (Blue Book flipping pages)
export const BookModel = ({ position }) => {
  const ref = useRef();
  const pageRef = useRef();
  const vAngle = 0.45; // Deeper fold (approx 26 degrees)

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.2;
      ref.current.rotation.y += delta * 0.3;
      ref.current.rotation.x = 0.5;
      ref.current.rotation.z = -0.1;
    }
    if (pageRef.current) {
      // Flip the page back and forth between the V angles
      const angle = vAngle + ((Math.sin(state.clock.elapsedTime * 2) + 1) / 2) * (Math.PI - vAngle * 2);
      pageRef.current.rotation.z = angle;
    }
  });

  return (
    <group position={position} ref={ref} scale={1.2}>
      
      {/* LEFT SIDE OF THE V */}
      <group rotation={[0, 0, -vAngle]}>
        {/* Book Cover Left */}
        <mesh position={[-0.55, -0.05, 0]}>
          <boxGeometry args={[1.1, 0.1, 1.6]} />
          {cartoonMaterial('#0175C2', '#0175C2', 0.2)}
        </mesh>
        {/* Left pages block */}
        <mesh position={[-0.5, 0.05, 0]}>
          <boxGeometry args={[1.0, 0.1, 1.4]} />
          {cartoonMaterial('#ffffff')}
        </mesh>
      </group>

      {/* RIGHT SIDE OF THE V */}
      <group rotation={[0, 0, vAngle]}>
        {/* Book Cover Right */}
        <mesh position={[0.55, -0.05, 0]}>
          <boxGeometry args={[1.1, 0.1, 1.6]} />
          {cartoonMaterial('#0175C2', '#0175C2', 0.2)}
        </mesh>
        {/* Right pages block */}
        <mesh position={[0.5, 0.05, 0]}>
          <boxGeometry args={[1.0, 0.1, 1.4]} />
          {cartoonMaterial('#ffffff')}
        </mesh>
      </group>

      {/* Flipping page (pivots at x=0) */}
      <group position={[0, 0.1, 0]} ref={pageRef}>
        <mesh position={[0.5, 0, 0]}>
          <boxGeometry args={[1.0, 0.02, 1.4]} />
          {cartoonMaterial('#e0f7fa', '#00e5ff', 0.5)}
        </mesh>
      </group>
      
      {/* Floating magic particles */}
      <mesh position={[1, 0.5, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        {cartoonMaterial('#00e5ff', '#00e5ff', 1)}
      </mesh>
      <mesh position={[-0.8, 0.8, 0.5]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        {cartoonMaterial('#00e5ff', '#00e5ff', 1)}
      </mesh>
    </group>
  );
};

// 2. On Seat Order (Restaurant / Detailed Burger)
export const BurgerModel = ({ position }) => {
  const ref = useRef();
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y -= delta * 0.4;
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.5) * 0.05;
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + 1) * 0.2;
    }
  });

  return (
    <group position={position} ref={ref} scale={1.2}>
      {/* Top Bun */}
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.8, 1, 0.5, 32]} />
        {cartoonMaterial('#ffb74d')}
      </mesh>
      
      {/* Sesame Seeds */}
      {[...Array(8)].map((_, i) => (
        <mesh key={i} position={[Math.cos(i) * 0.4, 0.85, Math.sin(i) * 0.4]} rotation={[0.2, i, 0]}>
          <capsuleGeometry args={[0.03, 0.06, 4, 8]} />
          {cartoonMaterial('#ffffff')}
        </mesh>
      ))}

      {/* Lettuce */}
      <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.9, 0.15, 8, 32]} />
        {cartoonMaterial('#4caf50')}
      </mesh>

      {/* Tomato */}
      <mesh position={[0.2, 0.2, 0.2]}>
        <cylinderGeometry args={[0.8, 0.8, 0.1, 32]} />
        {cartoonMaterial('#f44336')}
      </mesh>
      <mesh position={[-0.2, 0.15, -0.2]}>
        <cylinderGeometry args={[0.8, 0.8, 0.1, 32]} />
        {cartoonMaterial('#f44336')}
      </mesh>

      {/* Cheese */}
      <mesh position={[0, 0.05, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[1.8, 0.05, 1.8]} />
        {cartoonMaterial('#ffeb3b')}
      </mesh>

      {/* Patty */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.95, 0.95, 0.3, 32]} />
        {cartoonMaterial('#5d4037')}
      </mesh>

      {/* Bottom Bun */}
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[1, 0.8, 0.4, 32]} />
        {cartoonMaterial('#ffb74d')}
      </mesh>
    </group>
  );
};

// 3. Smart Parking (Detailed Car)
export const CarModel = ({ position }) => {
  const ref = useRef();
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.3;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 2) * 0.1;
      ref.current.position.y = position[1] + Math.cos(state.clock.elapsedTime) * 0.2;
    }
  });

  return (
    <group position={position} ref={ref} scale={1.2}>
      {/* Car Base Body */}
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[2.4, 0.6, 1.3]} />
        {cartoonMaterial('#00e5ff')}
      </mesh>
      
      {/* Car Top / Cabin */}
      <mesh position={[-0.2, 0.4, 0]}>
        <boxGeometry args={[1.2, 0.5, 1.1]} />
        {cartoonMaterial('#00b8d4')}
      </mesh>

      {/* Windows (Glass) */}
      {/* Windshield */}
      <mesh position={[0.4, 0.4, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.1, 0.45, 1.0]} />
        {cartoonMaterial('#1a237e', '#1a237e', 0.2)}
      </mesh>
      {/* Back Window */}
      <mesh position={[-0.8, 0.4, 0]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.1, 0.45, 1.0]} />
        {cartoonMaterial('#1a237e', '#1a237e', 0.2)}
      </mesh>
      {/* Side Windows */}
      <mesh position={[-0.2, 0.4, 0.56]}>
        <boxGeometry args={[1.0, 0.4, 0.05]} />
        {cartoonMaterial('#1a237e', '#1a237e', 0.2)}
      </mesh>
      <mesh position={[-0.2, 0.4, -0.56]}>
        <boxGeometry args={[1.0, 0.4, 0.05]} />
        {cartoonMaterial('#1a237e', '#1a237e', 0.2)}
      </mesh>

      {/* Headlights */}
      <mesh position={[1.2, -0.1, 0.4]}>
        <boxGeometry args={[0.05, 0.2, 0.3]} />
        {cartoonMaterial('#ffffff', '#ffffff', 2)}
      </mesh>
      <mesh position={[1.2, -0.1, -0.4]}>
        <boxGeometry args={[0.05, 0.2, 0.3]} />
        {cartoonMaterial('#ffffff', '#ffffff', 2)}
      </mesh>

      {/* Taillights */}
      <mesh position={[-1.2, -0.1, 0.4]}>
        <boxGeometry args={[0.05, 0.15, 0.3]} />
        {cartoonMaterial('#ff1744', '#ff1744', 1.5)}
      </mesh>
      <mesh position={[-1.2, -0.1, -0.4]}>
        <boxGeometry args={[0.05, 0.15, 0.3]} />
        {cartoonMaterial('#ff1744', '#ff1744', 1.5)}
      </mesh>

      {/* Wheels */}
      <mesh position={[0.7, -0.4, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.2, 24]} />
        {cartoonMaterial('#212121')}
      </mesh>
      {/* Hubcap */}
      <mesh position={[0.7, -0.4, 0.81]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
        {cartoonMaterial('#eeeeee')}
      </mesh>

      <mesh position={[-0.7, -0.4, 0.7]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.2, 24]} />
        {cartoonMaterial('#212121')}
      </mesh>
      <mesh position={[-0.7, -0.4, 0.81]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
        {cartoonMaterial('#eeeeee')}
      </mesh>

      <mesh position={[0.7, -0.4, -0.7]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.2, 24]} />
        {cartoonMaterial('#212121')}
      </mesh>
      <mesh position={[0.7, -0.4, -0.81]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
        {cartoonMaterial('#eeeeee')}
      </mesh>

      <mesh position={[-0.7, -0.4, -0.7]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.2, 24]} />
        {cartoonMaterial('#212121')}
      </mesh>
      <mesh position={[-0.7, -0.4, -0.81]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.05, 16]} />
        {cartoonMaterial('#eeeeee')}
      </mesh>
    </group>
  );
};

// 4. Vision Verified (Magnifying Glass)
export const MagnifyingGlassModel = ({ position }) => {
  const ref = useRef();
  const wobbleRef = useRef();

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.5;
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime) * 0.1;
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
    if (wobbleRef.current) {
      // The whole object tilts slightly for the glint effect
      wobbleRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 3) * 0.1;
      wobbleRef.current.rotation.y = Math.cos(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  return (
    <group position={position} ref={ref} scale={1.2}>
      {/* Group everything that should tilt together */}
      <group ref={wobbleRef}>
        
        {/* Handle */}
        <mesh position={[0, -1.4, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 1.2, 16]} />
          {cartoonMaterial('#37474f')}
        </mesh>
        
        {/* Handle Base */}
        <mesh position={[0, -2.0, 0]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          {cartoonMaterial('#00e5ff', '#00e5ff', 0.5)}
        </mesh>
        
        {/* Handle Connector (where handle meets ring) */}
        <mesh position={[0, -0.8, 0]}>
          <boxGeometry args={[0.2, 0.2, 0.1]} />
          {cartoonMaterial('#37474f')}
        </mesh>

        {/* Frame Ring */}
        <mesh position={[0, 0, 0]}>
          <torusGeometry args={[0.8, 0.1, 16, 64]} />
          {cartoonMaterial('#b0bec5')}
        </mesh>

        {/* Glass Lens */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.75, 0.75, 0.05, 64]} />
          <meshPhysicalMaterial 
            color="#e0f7fa"
            transmission={0.6} 
            opacity={0.8} 
            metalness={0.1}
            roughness={0.1}
            ior={1.5}
            thickness={0.5}
            transparent={true}
          />
        </mesh>
      </group>
    </group>
  );
};

// --- About Me & Skills Models ---

export const FootballModel = ({ position, scale = 0.7 }) => {
  const ref = useRef();
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.5;
      ref.current.rotation.y += delta * 0.8;
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.3;
    }
  });

  const footballGeo = React.useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.attributes.position;
    const colors = [];
    
    // Pattern to make it look like a soccer ball
    for (let i = 0; i < pos.count; i += 3) {
      // Random deterministic pattern for black patches
      const isBlack = (i % 12 === 0) || (i % 27 === 0);
      const c = isBlack ? [0.1, 0.1, 0.1] : [1.0, 1.0, 1.0];
      colors.push(...c, ...c, ...c);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return geo;
  }, []);

  return (
    <mesh position={position} ref={ref} scale={scale} geometry={footballGeo}>
      <meshStandardMaterial vertexColors={true} flatShading={true} roughness={0.8} />
    </mesh>
  );
};

export const TravelModel = ({ position, scale = 0.6 }) => {
  const ref = useRef();
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.5;
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime) * 0.2;
      ref.current.position.y = position[1] + Math.cos(state.clock.elapsedTime * 1.5) * 0.2;
    }
  });

  return (
    <group position={position} ref={ref} scale={scale}>
      {/* Fuselage */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.3, 1.5, 8, 16]} />
        <meshStandardMaterial color="#eeeeee" roughness={0.5} />
      </mesh>
      {/* Main Wings */}
      <mesh position={[-0.2, 0, 0]}>
        <boxGeometry args={[0.6, 0.05, 2.5]} />
        <meshStandardMaterial color="#dddddd" roughness={0.5} />
      </mesh>
      {/* Vertical Tail */}
      <mesh position={[0.8, 0.3, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.4, 0.5, 0.05]} />
        <meshStandardMaterial color="#cc4444" roughness={0.5} />
      </mesh>
      {/* Horizontal Tail */}
      <mesh position={[0.9, 0, 0]}>
        <boxGeometry args={[0.3, 0.05, 1.0]} />
        <meshStandardMaterial color="#dddddd" roughness={0.5} />
      </mesh>
      {/* Engine Left */}
      <mesh position={[-0.2, -0.15, 0.6]}>
        <cylinderGeometry args={[0.1, 0.1, 0.4, 16]} />
        <meshStandardMaterial color="#666666" roughness={0.7} />
      </mesh>
      {/* Engine Right */}
      <mesh position={[-0.2, -0.15, -0.6]}>
        <cylinderGeometry args={[0.1, 0.1, 0.4, 16]} />
        <meshStandardMaterial color="#666666" roughness={0.7} />
      </mesh>
    </group>
  );
};

export const MusicModel = ({ position, scale = 0.6 }) => {
  const ref = useRef();
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.5;
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime) * 0.2;
      ref.current.position.y = position[1] + Math.cos(state.clock.elapsedTime * 1.5) * 0.2;
    }
  });

  return (
    <group position={position} ref={ref} scale={scale}>
      {/* Note stem 1 */}
      <mesh position={[-0.5, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 2, 16]} />
        {cartoonMaterial('#ff4081', '#ff4081', 1)}
      </mesh>
      {/* Note stem 2 */}
      <mesh position={[0.5, 0.2, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 2, 16]} />
        {cartoonMaterial('#ff4081', '#ff4081', 1)}
      </mesh>
      {/* Note base 1 */}
      <mesh position={[-0.8, -1, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        {cartoonMaterial('#b026ff', '#b026ff', 1)}
      </mesh>
      {/* Note base 2 */}
      <mesh position={[0.2, -0.8, 0]} rotation={[0, 0, Math.PI / 4]}>
        <cylinderGeometry args={[0.4, 0.4, 0.2, 32]} />
        {cartoonMaterial('#b026ff', '#b026ff', 1)}
      </mesh>
      {/* Top connector */}
      <mesh position={[0, 1.1, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[1.2, 0.2, 0.1]} />
        {cartoonMaterial('#ff4081', '#ff4081', 1)}
      </mesh>
    </group>
  );
};

export const FlutterLogoModel = ({ position }) => {
  const ref = useRef();
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y -= delta * 0.5;
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });
  return (
    <group position={position} ref={ref} scale={0.6}>
      {/* Top wing */}
      <mesh position={[0, 0.6, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[1.5, 0.3, 0.1]} />
        {cartoonMaterial('#00e5ff', '#00e5ff', 1)}
      </mesh>
      {/* Middle wing */}
      <mesh position={[-0.4, 0, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[1.0, 0.3, 0.1]} />
        {cartoonMaterial('#0288d1', '#0288d1', 1)}
      </mesh>
      {/* Bottom wing */}
      <mesh position={[0.2, -0.6, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[1.2, 0.3, 0.1]} />
        {cartoonMaterial('#00b8d4', '#00b8d4', 1)}
      </mesh>
    </group>
  );
};
