'use client';

import * as React from 'react';
import { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Box, Typography, SxProps, Theme, useTheme, useMediaQuery } from '@mui/material';
import { hero3dConfig, Hero3DConfig } from './hero3d.config';
import { CenterModel } from './CenterModel';
import { OrbitingProducts } from './OrbitingProducts';
import { Hero3DFallback } from './Hero3DFallback';

interface HeroSceneProps {
  config?: Hero3DConfig;
  sx?: SxProps<Theme>;
}

// Parallax rig that tilts scene slightly based on mouse pointer
function ParallaxRig({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      // Gentle parallax tilt: lerp towards pointer position
      const targetY = state.pointer.x * 0.12;
      const targetX = -state.pointer.y * 0.08;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        0.05
      );
    }
  });

  return <group ref={groupRef}>{children}</group>;
}

export function HeroScene({ config = hero3dConfig, sx }: HeroSceneProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const containerRef = useRef<HTMLDivElement>(null);

  const [isInView, setIsInView] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Check prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener?.('change', handler);
    return () => mediaQuery.removeEventListener?.('change', handler);
  }, []);

  // Pause canvas rendering when scrolled off screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '120px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Return static fallback if user prefers reduced motion
  if (prefersReducedMotion) {
    return <Hero3DFallback sx={sx} />;
  }

  const dpr = isMobile ? config.mobile.dpr : config.desktop.dpr;
  const disableShadows = isMobile && config.mobile.disableShadows;

  return (
    <Box
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        if (typeof document !== 'undefined') {
          document.body.style.cursor = 'auto';
        }
      }}
      sx={{
        width: '100%',
        height: '100%',
        aspectRatio: '1 / 0.92',
        minHeight: { xs: 360, sm: 420, md: 480 },
        backgroundColor: 'blushSurface',
        borderRadius: { xs: 5, md: 7 },
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        ...sx,
      }}
    >
      {/* Decorative Blush backdrop circle */}
      <Box
        sx={{
          position: 'absolute',
          width: '78%',
          height: '78%',
          borderRadius: '50%',
          backgroundColor:
            theme.palette.tokens?.tints?.softPink || 'rgba(240, 221, 224, 0.65)',
          pointerEvents: 'none',
        }}
      />

      {/* 3D WebGL Canvas */}
      <Canvas
        camera={{ position: [0, 0.35, 5.2], fov: 42 }}
        dpr={dpr}
        frameloop={isInView ? 'always' : 'never'}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        aria-label="3D Interactive Hero Product Orbit Showcase"
        role="img"
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Subtle Ambient & Directional Lighting */}
        <ambientLight intensity={1.3} color="#FFF7F2" />
        <directionalLight
          position={[4, 5, 4]}
          intensity={1.8}
          color="#FFF5EB"
        />
        <directionalLight
          position={[-4, 2, -2]}
          intensity={0.8}
          color="#F5D5D8"
        />

        {/* OrbitControls: Horizontal drag rotation only */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 2}
          maxPolarAngle={Math.PI / 2}
          rotateSpeed={0.55}
          dampingFactor={0.08}
        />

        {/* Parallax Group with Centre Model and Orbiting Products */}
        <ParallaxRig>
          {/* Center 3D Model with Floating & Soft Ground Shadow */}
          <CenterModel
            glbPath={config.centerModel.glbPath}
            scale={config.centerModel.scale}
            position={config.centerModel.position}
            autoRotateSpeed={config.centerModel.autoRotateSpeed}
            floatSpeed={config.centerModel.floatSpeed}
            floatIntensity={config.centerModel.floatIntensity}
            floatingRange={config.centerModel.floatingRange}
            disableShadows={disableShadows}
          />

          {/* Orbiting Products Circle */}
          <OrbitingProducts
            products={config.products}
            radius={config.orbit.radius}
            speed={config.orbit.speed}
            tiltAngle={config.orbit.tiltAngle}
            yWaveAmplitude={config.orbit.yWaveAmplitude}
            isCanvasHovered={isHovered}
            isMobile={isMobile}
          />
        </ParallaxRig>
      </Canvas>

      {/* Floating subtle interaction hint */}
      <Box
        sx={{
          position: 'absolute',
          bottom: { xs: 12, sm: 16 },
          px: 1.5,
          py: 0.5,
          borderRadius: '999px',
          backgroundColor: 'rgba(255, 255, 255, 0.65)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(227, 207, 199, 0.45)',
          pointerEvents: 'none',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 0.8,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontSize: '0.6875rem',
            fontWeight: 500,
            color: 'text.secondary',
            letterSpacing: '0.03em',
          }}
        >
          ✦ Drag horizontally to rotate · Click items to view
        </Typography>
      </Box>
    </Box>
  );
}
