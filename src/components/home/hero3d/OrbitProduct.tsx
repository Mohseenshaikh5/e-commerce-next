'use client';

import * as React from 'react';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Billboard, useTexture, useGLTF, Html } from '@react-three/drei';
import { useRouter } from 'next/navigation';
import { HeroProductConfig } from './hero3d.config';

interface OrbitProductProps {
  product: HeroProductConfig;
  position: [number, number, number];
  depthScale: number;
  depthOpacity: number;
  onHoverStateChange?: (isHovered: boolean) => void;
}

// Inner component for rendering PNG texture on billboard plane
function ProductBillboardImage({
  image,
  size = [0.85, 0.85],
  opacity = 1,
  selfSpinSpeed = 0.6,
  isItemHovered = false,
}: {
  image: string;
  size?: [number, number];
  opacity?: number;
  selfSpinSpeed?: number;
  isItemHovered?: boolean;
}) {
  const texture = useTexture(image);
  const meshRef = useRef<THREE.Mesh>(null);

  // Set color space for correct gamma
  React.useEffect(() => {
    if (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
    }
  }, [texture]);

  // Compute natural aspect ratio so product is never stretched
  const img = texture.image as any;
  const imgWidth = img?.width || 1;
  const imgHeight = img?.height || 1;
  const aspect = imgWidth / imgHeight;

  // Use base target height in 3D units, scale width proportionally
  const baseHeight = size?.[1] || 0.9;
  const planeWidth = aspect >= 1 ? (size?.[0] || 0.85) : baseHeight * aspect;
  const planeHeight = aspect >= 1 ? (size?.[0] || 0.85) / aspect : baseHeight;

  // Subtle natural self-spin / roll
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.z += delta * (selfSpinSpeed * 0.35);
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[planeWidth, planeHeight]} />
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.01}
        opacity={opacity}
        toneMapped={false}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// Inner component when a custom GLB model is provided
function ProductGLBModel({
  glbPath,
  selfSpinSpeed = 0.8,
}: {
  glbPath: string;
  selfSpinSpeed?: number;
}) {
  const gltf = useGLTF(glbPath);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * selfSpinSpeed;
    }
  });

  return (
    <group ref={groupRef} scale={0.5}>
      <primitive object={gltf.scene.clone()} />
    </group>
  );
}

export function OrbitProduct({
  product,
  position,
  depthScale,
  depthOpacity,
  onHoverStateChange,
}: OrbitProductProps) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);

  const handlePointerOver = (e: any) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
    onHoverStateChange?.(true);
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
    onHoverStateChange?.(false);
  };

  const handleClick = (e: any) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    router.push(`/product/${product.slug}`);
  };

  // Hover scale factor: expand slightly when mouse is over
  const targetScale = (hovered ? depthScale * 1.18 : depthScale);

  return (
    <group
      ref={groupRef}
      position={position}
      scale={targetScale}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {product.glbPath ? (
        <React.Suspense fallback={null}>
          <ProductGLBModel
            glbPath={product.glbPath}
            selfSpinSpeed={product.selfSpinSpeed}
          />
        </React.Suspense>
      ) : (
        <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
          <React.Suspense fallback={null}>
            <ProductBillboardImage
              image={product.image}
              size={product.size || [0.85, 0.85]}
              opacity={depthOpacity}
              selfSpinSpeed={product.selfSpinSpeed}
              isItemHovered={hovered}
            />
          </React.Suspense>
        </Billboard>
      )}

      {/* Floating Product Name Tooltip Badge on Hover */}
      {hovered && (
        <Html
          position={[0, -0.58, 0]}
          center
          distanceFactor={6}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              backgroundColor: 'rgba(42, 30, 30, 0.88)',
              color: '#FFFFFF',
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 600,
              fontFamily: 'var(--font-dm-sans), sans-serif',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
              boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
              backdropFilter: 'blur(6px)',
              border: '1px solid rgba(255,255,255,0.15)',
              transform: 'scale(1)',
              animation: 'fadeIn 0.15s ease-out',
            }}
          >
            {product.name}
          </div>
        </Html>
      )}
    </group>
  );
}

