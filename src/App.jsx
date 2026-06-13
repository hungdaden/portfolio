import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ScrollControls, Scroll, useScroll, useTexture, Text, Billboard } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { BookModel, BurgerModel, CarModel, MagnifyingGlassModel, FootballModel, MusicModel, TravelModel, FlutterLogoModel } from './components/ProjectModels';
import './index.css';

// --- 3D Components ---

const FlyingStars = () => {
  const count = 200;
  const mesh = useRef();

  // Store per-star data
  const [starsData] = React.useState(() => {
    return new Array(count).fill().map(() => ({
      pos: new THREE.Vector3(
        (Math.random() - 0.5) * 60, // X span
        (Math.random() - 0.5) * 60, // Y span
        (Math.random() - 0.5) * 30 - 15 // Z depth
      ),
      speed: Math.random() * 0.8 + 0.2, // Speed flying slowly to the left
      scale: Math.random() * 0.1 + 0.05
    }));
  }, []);

  useFrame((state, delta) => {
    if (!mesh.current) return;
    const dummy = new THREE.Object3D();

    starsData.forEach((star, i) => {
      // Move star horizontally to the left
      star.pos.x -= star.speed * delta;

      // Wrap around to the right if it goes off screen
      if (star.pos.x < -30) {
        star.pos.x = 30;
        star.pos.y = (Math.random() - 0.5) * 60; // randomize Y slightly
      }

      dummy.position.copy(star.pos);
      dummy.scale.set(star.scale, star.scale, star.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });

    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[null, null, count]}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshBasicMaterial color={[3.0, 3.0, 3.0]} toneMapped={false} />
    </instancedMesh>
  );
};

const Moon = () => {
  const moonRef = useRef();
  const lightGroupRef = useRef();
  const rootRef = useRef();
  const scroll = useScroll();
  const { width } = useThree((state) => state.viewport);

  const [moonTexture] = React.useState(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Base color: A nice cartoonish off-white
    ctx.fillStyle = '#f0f0f5';
    ctx.fillRect(0, 0, 1024, 512);

    // Draw cartoon craters
    const drawCrater = (x, y, r) => {
      // Outer rim (slightly darker than base)
      ctx.fillStyle = '#e0e0e8';
      ctx.beginPath();
      ctx.arc(x, y, r * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Inner shadow (darker still, offset for fake 2D depth)
      ctx.fillStyle = '#c8c8d2';
      ctx.beginPath();
      ctx.arc(x + r * 0.1, y + r * 0.1, r, 0, Math.PI * 2);
      ctx.fill();
    };

    // Draw a bunch of random craters
    for (let i = 0; i < 80; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      const r = Math.random() * 20 + 5;
      drawCrater(x, y, r);
    }

    // A few big distinct craters to anchor the cartoon look
    drawCrater(200, 150, 45);
    drawCrater(800, 300, 50);
    drawCrater(500, 400, 35);
    drawCrater(100, 350, 40);
    drawCrater(600, 100, 30);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });

  useFrame((state, delta) => {
    if (moonRef.current) {
      moonRef.current.rotation.y += delta * 0.05;
      moonRef.current.rotation.z += delta * 0.02;
    }
    if (lightGroupRef.current && rootRef.current) {
      const scrollOffset = scroll.offset;
      lightGroupRef.current.rotation.y = scrollOffset * Math.PI * 2.5 - Math.PI / 2;

      const baseVertical = 0;
      const baseX = width < 5 ? 0 : 4;

      rootRef.current.position.y = baseVertical - scrollOffset * 5;
      // Moon moves completely out of the screen faster (large multiplier because Z=-8 is very wide)
      const horizontalShift = scrollOffset > 0.03 ? (scrollOffset - 0.03) * 150 : 0;
      rootRef.current.position.x = baseX + horizontalShift;
    }
  });

  const isMobile = width < 5;

  const glowTexture = React.useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.3, 'rgba(150, 200, 255, 0.5)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
  }, []);

  return (
    <group ref={rootRef} position={[isMobile ? 0 : 4, 0, -8]}>
      <group ref={lightGroupRef}>
        <directionalLight position={[15, 0, 0]} intensity={2.2} castShadow />
      </group>

      {/* Soft Radial Glow behind the moon */}
      <sprite scale={[18, 18, 1]} position={[0, 0, -1]}>
        <spriteMaterial map={glowTexture} blending={THREE.AdditiveBlending} depthWrite={false} opacity={0.4} />
      </sprite>

      <mesh ref={moonRef}>
        <sphereGeometry args={[4.5, 64, 64]} />
        <meshToonMaterial
          map={moonTexture}
        />
      </mesh>
    </group>
  );
};

// --- Solar System Tech Stack ---
const TechSolarSystem = ({ position }) => {
  const planetRefs = useRef([]);
  const textRefs = useRef([]);
  const rootRef = useRef();
  const scroll = useScroll();
  const { width } = useThree((state) => state.viewport);

  const planets = React.useMemo(() => [
    { name: 'Flutter', color: '#02569B', radius: 1.5, speed: 0.8, size: 0.25 },
    { name: 'Dart', color: '#0175C2', radius: 2.2, speed: 0.6, size: 0.2 },
    { name: 'Firebase', color: '#FFCA28', radius: 2.9, speed: 0.5, size: 0.25 },
    { name: 'SQLite', color: '#003B57', radius: 3.6, speed: 0.4, size: 0.15 },
    { name: 'BLoC', color: '#8A2BE2', radius: 4.3, speed: 0.35, size: 0.2 },
    { name: 'Rest API', color: '#00E5FF', radius: 5.0, speed: 0.25, size: 0.18 },
    { name: 'Git', color: '#F05032', radius: 5.7, speed: 0.2, size: 0.22 },
  ], []);

  useFrame((state) => {
    // Multiply by 0.3 to slow down all planets significantly
    const time = state.clock.getElapsedTime() * 0.3;
    planetRefs.current.forEach((ref, index) => {
      if (ref && planets[index]) {
        const planet = planets[index];
        // Use exact geometric translation in XZ plane
        ref.position.x = Math.cos(time * planet.speed) * planet.radius;
        ref.position.z = Math.sin(time * planet.speed) * planet.radius;
      }
    });

    if (rootRef.current && width >= 5) {
      // scroll.offset goes from 0 to 1 over 7 pages. Page 1 is around 1/6.
      const rawProgress = scroll.offset * 6;
      const progress = Math.min(Math.max(rawProgress, 0), 1);
      // Ease out sine curve for smooth deceleration
      const easeProgress = Math.sin((progress * Math.PI) / 2);

      // Start off-screen left (-10) and fly into the right side (2.5) because moon is gone
      rootRef.current.position.x = -10 + easeProgress * 12.5;

      // Dynamic tilt: tilt down to 0.9 radians (approx 50 degrees) for a better top-down view of orbits
      const currentTilt = 0.2 + easeProgress * 0.7;
      rootRef.current.rotation.x = currentTilt;

      // Anti-rotate texts so they keep facing the camera perfectly
      textRefs.current.forEach((text) => {
        if (text) text.rotation.x = -currentTilt;
      });
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={[0.2, 0, 0]} scale={0.65}>
      {/* Sun */}
      <mesh>
        <sphereGeometry args={[0.6, 32, 32]} />
        <meshBasicMaterial color="#FFD700" />
      </mesh>

      {/* Planets */}
      {planets.map((planet, i) => (
        <group key={i}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[planet.radius - 0.015, planet.radius + 0.015, 64]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.15} side={THREE.DoubleSide} />
          </mesh>

          {/* Planet Group (Translated in useFrame) */}
          <group ref={el => planetRefs.current[i] = el}>
            <mesh>
              <sphereGeometry args={[planet.size, 32, 32]} />
              <meshStandardMaterial color={planet.color} roughness={0.4} metalness={0.2} />
            </mesh>
            {/* Fixed rotation to perfectly counter parent group tilt */}
            <Text
              ref={el => textRefs.current[i] = el}
              position={[0, planet.size + 0.4, 0]}
              rotation={[-0.2, 0, 0]}
              fontSize={0.28}
              color="white"
              fontWeight="bold"
              outlineWidth={0.025}
              outlineColor={planet.color}
            >
              {planet.name}
            </Text>
          </group>
        </group>
      ))}
    </group>
  );
};

// --- HTML Content & Logic ---
const HTMLContent = () => {
  return (
    <Scroll html style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>

      {/* Page 0: Home & About (Merged) */}
      <section id="about" className="section hero-section">
        <div style={{ maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '3rem' }}>

          <div>
            <h1 className="title">I'm Hung</h1>
            <h2 className="subtitle">Flutter Application Developer</h2>
            <div className="info-block" style={{ marginBottom: 0 }}>
              <h3 className="info-title">Student at UTT</h3>
              <p className="info-text">
                Based in Vietnam <span className="waving-flag"></span>
              </p>
            </div>
          </div>

          <div className="info-block" style={{ maxWidth: '600px', marginTop: '1rem' }}>
            <p className="info-text">Passionate about football, traveling, and music.</p>
          </div>

        </div>
      </section>

      {/* Page 1: Tech Stack */}
      <section id="tech-stack" className="section">
        <div style={{ maxWidth: '800px' }}>
          <div className="info-block" style={{ background: 'transparent', boxShadow: 'none' }}>
            <h3 className="info-title" style={{ fontSize: '3rem', textShadow: '0 0 15px rgba(255,255,255,0.3)' }}>Tech Stack</h3>
            <p className="info-text">My universe of skills.</p>

            <div className="skills-container" style={{ marginTop: '2rem', maxWidth: '450px' }}>
              {[
                { name: 'Flutter', color: '#02569B' },
                { name: 'Dart', color: '#0175C2' },
                { name: 'Firebase', color: '#FFCA28' },
                { name: 'SQLite', color: '#003B57' },
                { name: 'BLoC', color: '#8A2BE2' },
                { name: 'Rest API', color: '#00E5FF' },
                { name: 'Git', color: '#F05032' }
              ].map(skill => (
                <span
                  key={skill.name}
                  className="skill-tag"
                  style={{ '--skill-color': skill.color }}
                >
                  {skill.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Page 2: Project 1 */}
      <section id="project-1" className="section">
        <div style={{ maxWidth: '700px', alignSelf: 'flex-start' }}>
          <h2 className="title" style={{ fontSize: '4rem', marginBottom: '2rem' }}>What I Built</h2>
          <div className="project-card">
            <div className="project-date">2025 - Present</div>
            <h3 className="project-title">Toeic Tracker</h3>
            <p className="project-desc">
              AI-powered TOEIC learning application that stores user learning data and uses Mun AI to analyze performance and provide personalized recommendations for improving TOEIC scores. Includes integrated practice tests and review features.
            </p>
          </div>
        </div>
      </section>

      {/* Page 4: Project 2 */}
      <section id="project-2" className="section">
        <div style={{ maxWidth: '100%' }}>
          <div className="project-card">
            <div className="project-date">2025 - Present</div>
            <h3 className="project-title">On Seat Order</h3>
            <p className="project-desc">
              Restaurant Order System Improvement project allowing customers to scan QR codes and place orders directly at tables. Reduces waiting time, simplifies ordering, and improves service efficiency.
            </p>
          </div>
        </div>
      </section>

      {/* Page 5: Project 3 */}
      <section id="project-3" className="section">
        <div style={{ maxWidth: '100%' }}>
          <div className="project-card">
            <div className="project-date">2025</div>
            <h3 className="project-title">Smart Parking Solution</h3>
            <p className="project-desc">
              Scientific research project on smart parking systems using AI models to detect parking spaces and vehicles, provide optimal parking guidance, and reduce traffic congestion.
            </p>
          </div>
        </div>
      </section>

      {/* Page 6: Project 4 */}
      <section id="project-4" className="section">
        <div style={{ maxWidth: '100%' }}>
          <div className="project-card">
            <div className="project-date">2026</div>
            <h3 className="project-title">Vision Verified</h3>
            <p className="project-desc">
              AI-powered image verification and analysis project designed to detect AI-generated images, manipulations, or deepfakes using computer vision to improve digital media reliability.
            </p>
          </div>
        </div>
      </section>

      {/* Footer / Contact space */}
      <section id="contact" className="section right-align">
        <div style={{ maxWidth: '600px' }}>
          <h2 className="title" style={{ fontSize: '3rem' }}>Get In Touch</h2>
          <p className="info-text">Let's build something amazing together.</p>
        </div>
      </section>

    </Scroll>
  );
};

// --- Scene Component (Accesses Viewport) ---
const ScrollHandler = () => {
  const scroll = useScroll();
  React.useEffect(() => {
    const handleScrollTo = (e) => {
      const page = e.detail;
      scroll.el.scrollTo({ top: page * window.innerHeight, behavior: 'smooth' });
    };
    window.addEventListener('scrollToPage', handleScrollTo);
    return () => window.removeEventListener('scrollToPage', handleScrollTo);
  }, [scroll]);
  return null;
};

const Scene = () => {
  const { viewport } = useThree();
  const vh = viewport.height;

  return (
    <ScrollControls pages={7} damping={0.2}>
      <ScrollHandler />
      <FlyingStars />
      <Moon />

      <Scroll>
        {/* Page 0: Home & About Models */}
        {/* No models */}

        {/* Page 1: Tech Stack */}
        <TechSolarSystem position={[viewport.width < 5 ? 0 : -10, -vh * 1 - 0.3, 0]} />

        {/* Page 2: Toeic Tracker */}
        <BookModel position={[3.5, -vh * 2 - 0.3, 0]} />

        {/* Page 3: On Seat Order */}
        <BurgerModel position={[3.5, -vh * 3, 0]} />

        {/* Page 4: Smart Parking */}
        <CarModel position={[3.5, -vh * 4, 0]} />

        {/* Page 5: Vision Verified */}
        <MagnifyingGlassModel position={[3.5, -vh * 5, 0]} />
      </Scroll>

      <HTMLContent />
    </ScrollControls>
  );
};

function App() {
  const scrollTo = (e, pageIndex) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('scrollToPage', { detail: pageIndex }));
  };

  return (
    <>
      <nav className="navbar">
        <div className="nav-brand">Hoang Hung</div>
        <div className="nav-links">
          <a href="#about" onClick={(e) => scrollTo(e, 0)} className="nav-link">About</a>
          <a href="#project-1" onClick={(e) => scrollTo(e, 2.4)} className="nav-link">My projects</a>
          <a href="#contact" onClick={(e) => scrollTo(e, 6)} className="nav-link">Contact</a>
        </div>
      </nav>

      <div id="canvas-container">
        <Canvas camera={{ position: [0, 0, 6], fov: 60 }}>
          <ambientLight intensity={0.3} />
          <directionalLight position={[5, 5, 5]} intensity={0.5} />

          <Scene />

          <EffectComposer>
            <Bloom luminanceThreshold={1.0} mipmapBlur intensity={1.5} />
          </EffectComposer>
        </Canvas>
      </div>
    </>
  );
}

export default App;
