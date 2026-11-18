'use client';

import * as React from 'react';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { HeroProductConfig } from './hero3d.config';
import { OrbitProduct } from './OrbitProduct';

interface OrbitingProductsProps {
  products: HeroProductConfig[];
  radius?: number;
  speed?: number;
  tiltAngle?: number;
  yWaveAmplitude?: number;
  isCanvasHovered?: boolean;
  isMobile?: boolean;
}

export function OrbitingProducts({
  products,
  radius = 2.35,
  speed = 0.314, // ~20s per full rotation (2 * PI / 20)
  tiltAngle = 0.14,
  yWaveAmplitude = 0.12,
  isCanvasHovered = false,
  isMobile = false,
}: OrbitingProductsProps) {
  const [anyItemHovered, setAnyItemHovered] = useState(false);
  const orbitAngle = useRef(0);
  const groupRefs = useRef<(THREE.Group | null)[]>([]);

  // Filter count on mobile (max 3 for performance)
  const displayProducts = isMobile ? products.slice(0, 3) : products;
  const count = displayProducts.length;

  useFrame((_, delta) => {
    // Pause orbit when hovered
    const isPaused = isCanvasHovered || anyItemHovered;
    if (!isPaused) {
      orbitAngle.current += delta * speed;
    }

    const currentAngle = orbitAngle.current;

    displayProducts.forEach((_, i) => {
      const group = groupRefs.current[i];
      if (!group) return;

      const angle = currentAngle + i * ((2 * Math.PI) / count);
      const x = Math.cos(angle) * radius;
      const rawZ = Math.sin(angle) * radius;

      // Apply tilt to orbit plane (gives subtle 3D perspective)
      const tiltedY = -rawZ * Math.sin(tiltAngle) + Math.sin(angle * 2 + i) * yWaveAmplitude;
      const tiltedZ = rawZ * Math.cos(tiltAngle);

      group.position.set(x, tiltedY, tiltedZ);

      // Depth scaling: front products (positive Z) look larger, back products look smaller
      // Normalized depth factor t from 0 (deepest back) to 1 (frontmost)
      const t = Math.max(0, Math.min(1, (tiltedZ + radius) / (2 * radius)));
      const depthScale = 0.72 + t * 0.42; // scales between 0.72 and 1.14

      group.scale.setScalar(depthScale);
    });
  });

  return (
    <group>
      {displayProducts.map((product, i) => (
        <group
          key={product.id}
          ref={(el) => {
            groupRefs.current[i] = el;
          }}
        >
          <OrbitProduct
            product={product}
            position={[0, 0, 0]}
            depthScale={1}
            depthOpacity={0.92}
            onHoverStateChange={(hovered) => {
              setAnyItemHovered(hovered);
            }}
          />
        </group>
      ))}
    </group>
  );
}

