# Glow Beauty & Cosmetics E-Commerce Platform

A production-ready e-commerce platform built with Next.js 14 (App Router), React 18, TypeScript, Material UI (MUI v6), Redux Toolkit, and an interactive 3D WebGL hero showcase powered by Three.js and React Three Fiber.

---

## 3D Hero Visual Showcase

The homepage hero visual features a centered 3D luxury beauty product floating with smooth vertical oscillation, continuous soft rotation, grounded contact shadows, and 6 orbiting products moving in a depth-scaled planetary circle.

### Features
- **Dynamic 3D Canvas**: Built using `@react-three/fiber` and `@react-three/drei`.
- **Zero SSR Overhead / No Layout Shift**: Loaded dynamically via `next/dynamic({ ssr: false })` with a pixel-perfect MUI fallback (`Hero3DFallback.tsx`).
- **Interactive Orbit**:
  - Hover over the canvas or products to pause the planetary orbit.
  - Subtle mouse parallax tilts the scene organically.
  - Drag horizontally to rotate the center model (360° horizontal inspection with locked vertical tilt).
  - Click any orbiting product to directly navigate to its product details page (`/product/[slug]`).
- **Accessibility & Mobile Optimization**:
  - Automatically respects `prefers-reduced-motion` and displays the static illustration instead.
  - Mobile devices automatically scale down to 3 products and disable compute-heavy contact shadows.
  - Pauses WebGL rendering completely (`frameloop="never"`) when the hero is scrolled out of viewport using `IntersectionObserver`.

---

## How to replace the 3D models

All 3D settings and model paths are centralized in [`src/components/home/hero3d/hero3d.config.ts`](./src/components/home/hero3d/hero3d.config.ts). You can swap in custom `.glb` models with a single line of configuration.

### 1. File Format & Compression
- **Format**: Standard `.glb` (binary glTF) or `.gltf` with embedded/separate buffers.
- **Draco Compression**: Always compress your models using Draco or `gltf-transform` to maintain 60 FPS performance and fast initial load:
  ```bash
  npx @gltf-transform/cli optimize input.glb /public/models/hero-model.glb --draco.compress
  ```
- **File Size Limits**:
  - Maximum size per `.glb` model: **under 1.5 MB**.
  - Total hero 3D assets combined: **under 4.0 MB**.

### 2. Replacing the Center 3D Model
1. Place your exported GLB file inside the public directory:
   ```
   /public/models/hero-model.glb
   ```
2. Open [`src/components/home/hero3d/hero3d.config.ts`](./src/components/home/hero3d/hero3d.config.ts) and verify `glbPath`:
   ```ts
   export const hero3dConfig: Hero3DConfig = {
     centerModel: {
       glbPath: '/models/hero-model.glb', // Points to your custom GLB
       usePlaceholderIfMissing: true,    // Falls back to procedural bottle if file not found
       scale: 1.35,                      // Adjust scale to fit the visual card
       position: [0, -0.2, 0],           // [X, Y, Z] offset inside the scene
       autoRotateSpeed: 0.5,             // Radians per second
       floatSpeed: 1.8,                  // Bobbing speed
       floatIntensity: 0.5,              // Oscillation amplitude
       floatingRange: [-0.06, 0.06],
     },
     // ...
   };
   ```
   *Tip: If no custom `.glb` model is present or the file is still being designed, the scene automatically renders an elegant procedural luxury glass and rose serum bottle with a metallic gold dropper.*

### 3. Replacing or Adding Orbiting Products
Each orbiting product in `hero3dConfig.products` supports both transparent PNG billboard images (default) and full 3D `.glb` meshes:
```ts
{
  id: 'prod-1',
  name: 'Velvet Matte Lipstick',
  slug: 'velvet-matte-lipstick',
  image: '/images/products/01_velvet_matte_lipstick.png', // Transparent PNG
  glbPath: '/models/products/lipstick.glb',              // Optional: Custom 3D model
  size: [0.85, 0.85],                                    // Billboard plane dimensions [W, H]
  selfSpinSpeed: 0.8,                                    // Axial spin speed
}
```

### 4. Scale, Position, and Pivot Tips
- **Pivot Origin**: In Blender or your 3D modeling tool, set the model's pivot/origin at its physical geometric center or bottom base (`0, 0, 0`) before export.
- **Recommended Scale**: Keep the model bounds normalized roughly within a `1.0 x 1.0 x 1.0` bounding unit box in your 3D software; fine-tune using `scale` in `hero3d.config.ts`.
- **Lighting & Materials**: The scene uses warm studio directional lighting (`#FFF5EB` key light, `#F5D5D8` fill light, `#FFF7F2` ambient) calibrated for cosmetic packaging, frosted glass, and satin/metallic materials.

---

## Development & Build Commands

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Run unit tests
npm test

# Run TypeScript type check
npx tsc --noEmit

# Production build
npm run build

# Start production server
npm start
```

