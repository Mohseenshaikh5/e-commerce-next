'use client';

import * as React from 'react';
import { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Float, ContactShadows, useGLTF } from '@react-three/drei';
import { useTheme } from '@mui/material/styles';

interface CenterModelProps {
  glbPath?: string | null;
  scale?: number;
  position?: [number, number, number];
  autoRotateSpeed?: number;
  floatSpeed?: number;
  floatIntensity?: number;
  floatingRange?: [number, number];
  disableShadows?: boolean;
}

// Procedural luxury cosmetic serum bottle (placeholder until custom .glb is provided)
function ProceduralBottle({
  roseColor,
  goldColor,
  glassColor,
  darkColor,
}: {
  roseColor: string;
  goldColor: string;
  glassColor: string;
  darkColor: string;
}) {
  const labelTexture = React.useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background: elegant ivory label
    ctx.fillStyle = '#FCF8F5';
    ctx.fillRect(0, 0, 512, 384);

    // Subtle gold inner frame
    ctx.strokeStyle = goldColor || '#C9A86A';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 480, 352);

    // Brand Title: G L O W
    ctx.fillStyle = darkColor || '#2A1E1E';
    ctx.font = 'bold 50px serif';
    ctx.textAlign = 'center';
    ctx.fillText('G L O W', 256, 135);

    // Gold accent line
    ctx.strokeStyle = goldColor || '#C9A86A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(156, 160);
    ctx.lineTo(356, 160);
    ctx.stroke();

    // Subtitle: RADIANCE ELIXIR
    ctx.fillStyle = '#6E554D';
    ctx.font = '600 20px sans-serif';
    ctx.fillText('RADIANCE ELIXIR', 256, 205);

    // Detail: 50 ML · 1.7 FL OZ
    ctx.fillStyle = '#9C857E';
    ctx.font = '16px sans-serif';
    ctx.fillText('50 ML · 1.7 FL. OZ.', 256, 265);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [goldColor, darkColor]);

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Outer Glass Body (Rounded cylinder) */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 1.25, 48, 1, false]} />
        <meshPhysicalMaterial
          color="#FFF5F2"
          transmission={0.35}
          opacity={0.95}
          transparent
          roughness={0.08}
          ior={1.45}
          thickness={0.8}
          reflectivity={0.6}
        />
      </mesh>

      {/* 2. Glass Base Rounded Chamfer */}
      <mesh position={[0, -0.725, 0]}>
        <cylinderGeometry args={[0.55, 0.48, 0.12, 48]} />
        <meshPhysicalMaterial
          color="#FFF5F2"
          transmission={0.35}
          opacity={0.95}
          transparent
          roughness={0.12}
          ior={1.45}
        />
      </mesh>

      {/* 3. Liquid Interior (Rose serum) */}
      <mesh position={[0, -0.18, 0]}>
        <cylinderGeometry args={[0.46, 0.46, 0.98, 36]} />
        <meshStandardMaterial
          color={roseColor}
          roughness={0.2}
          metalness={0.05}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* 4. Bottle Shoulder Taper */}
      <mesh position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.3, 0.55, 0.18, 48]} />
        <meshPhysicalMaterial
          color="#FFF5F2"
          transmission={0.35}
          roughness={0.1}
          transparent
        />
      </mesh>

      {/* 5. Metallic Gold Collar */}
      <mesh position={[0, 0.76, 0]}>
        <cylinderGeometry args={[0.26, 0.28, 0.2, 48]} />
        <meshStandardMaterial
          color={goldColor}
          metalness={0.9}
          roughness={0.18}
        />
      </mesh>

      {/* 6. Gold Dropper Ring Accent */}
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.29, 0.29, 0.05, 48]} />
        <meshStandardMaterial
          color={goldColor}
          metalness={0.95}
          roughness={0.12}
        />
      </mesh>

      {/* 7. Dropper Pipette Bulb / Cap */}
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.22, 0.24, 0.32, 36]} />
        <meshStandardMaterial
          color={darkColor}
          roughness={0.4}
          metalness={0.2}
        />
      </mesh>

      {/* 8. Top Pipette Tip */}
      <mesh position={[0, 1.25, 0]}>
        <sphereGeometry args={[0.18, 24, 24]} />
        <meshStandardMaterial
          color={darkColor}
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>

      {/* 9. Minimalist Branding Label Strip */}
      <mesh position={[0, -0.05, 0.555]}>
        <planeGeometry args={[0.42, 0.32]} />
        {labelTexture ? (
          <meshBasicMaterial
            map={labelTexture}
            transparent
            toneMapped={false}
          />
        ) : (
          <meshStandardMaterial
            color="#FFFFFF"
            roughness={0.4}
            transparent
            opacity={0.95}
          />
        )}
      </mesh>
    </group>
  );
}

// GLTF model wrapper when a real .glb file is present
function GLTFLoaderItem({ url }: { url: string }) {
  const gltf = useGLTF(url);
  return <primitive object={gltf.scene.clone()} />;
}

export function CenterModel({
  glbPath = null,
  scale = 1.35,
  position = [0, -0.2, 0],
  autoRotateSpeed = 0.5,
  floatSpeed = 1.8,
  floatIntensity = 0.5,
  floatingRange = [-0.06, 0.06],
  disableShadows = false,
}: CenterModelProps) {
  const theme = useTheme();
  const groupRef = useRef<THREE.Group>(null);
  const [modelAvailable, setModelAvailable] = useState<boolean>(false);

  // Check if custom .glb file exists at provided path
  useEffect(() => {
    let active = true;
    if (!glbPath) {
      setModelAvailable(false);
      return;
    }

    fetch(glbPath, { method: 'HEAD' })
      .then((res) => {
        if (active && res.ok && res.status === 200) {
          setModelAvailable(true);
        } else if (active) {
          setModelAvailable(false);
        }
      })
      .catch(() => {
        if (active) setModelAvailable(false);
      });

    return () => {
      active = false;
    };
  }, [glbPath]);

  // Gentle continuous rotation on its Y axis
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * autoRotateSpeed;
    }
  });

  const roseColor = theme.palette.primary.main;
  const goldColor = theme.palette.goldAccent || '#B8935A';
  const glassColor = theme.palette.blushSurface || '#F3E1DC';
  const darkColor = theme.palette.secondary.main || '#2A1E1E';

  return (
    <group position={position} scale={scale}>
      <Float
        speed={floatSpeed}
        rotationIntensity={0.2}
        floatIntensity={floatIntensity}
        floatingRange={floatingRange}
      >
        <group ref={groupRef}>
          {modelAvailable && glbPath ? (
            <React.Suspense
              fallback={
                <ProceduralBottle
                  roseColor={roseColor}
                  goldColor={goldColor}
                  glassColor={glassColor}
                  darkColor={darkColor}
                />
              }
            >
              <GLTFLoaderItem url={glbPath} />
            </React.Suspense>
          ) : (
            <ProceduralBottle
              roseColor={roseColor}
              goldColor={goldColor}
              glassColor={glassColor}
              darkColor={darkColor}
            />
          )}
        </group>
      </Float>

      {/* Ground contact shadow under center model */}
      {!disableShadows && (
        <ContactShadows
          position={[0, -1.25, 0]}
          opacity={0.4}
          scale={3.6}
          blur={2.4}
          far={2.2}
          color={darkColor}
        />
      )}
    </group>
  );
}

