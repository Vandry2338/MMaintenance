# 3D Sphere Gallery Pattern — Full Implementation

## Reference Site: phantom.land

### Verified Tech Stack
- **3D Engine:** Three.js with WebGL
- **Geometry:** Custom sphere with fibonacci spiral card distribution
- **Interaction:** Click-drag to rotate, inertia on release
- **Cards:** Rectangular planes with texture maps (images or video)
- **Background:** Pure black (#000000)
- **Sound:** Web Audio API toggle

### Complete Component

```tsx
"use client";
import { Canvas, useFrame, useThree, useLoader } from "@react-three/fiber";
import { useRef, useState, useEffect, useMemo } from "react";
import * as THREE from "three";

interface CardItem {
  id: string;
  title: string;
  imageSrc?: string;
  videoSrc?: string;
}

function SphereOfCards({ items, radius = 6 }: { items: CardItem[]; radius?: number }) {
  const groupRef = useRef<THREE.Group>(null!);
  const isDragging = useRef(false);
  const previousMouse = useRef({ x: 0, y: 0 });
  const velocity = useRef({ x: 0.002, y: 0 }); // Slow auto-rotate initially
  const { gl } = useThree();

  // Fibonacci spiral positions
  const positions = useMemo(() => {
    return items.map((_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / items.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
      return new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );
    });
  }, [items, radius]);

  // Drag interaction
  useEffect(() => {
    const canvas = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      isDragging.current = true;
      previousMouse.current = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = "grabbing";
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - previousMouse.current.x;
      const dy = e.clientY - previousMouse.current.y;
      velocity.current = { x: dx * 0.005, y: dy * 0.005 };
      previousMouse.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      isDragging.current = false;
      canvas.style.cursor = "grab";
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerUp);
    canvas.style.cursor = "grab";

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerUp);
    };
  }, [gl]);

  // Animation loop with inertia
  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += velocity.current.x;
    groupRef.current.rotation.x += velocity.current.y;
    // Friction
    if (!isDragging.current) {
      velocity.current.x *= 0.97;
      velocity.current.y *= 0.97;
      // Minimum auto-rotation
      if (Math.abs(velocity.current.x) < 0.001) velocity.current.x = 0.001;
    }
  });

  return (
    <group ref={groupRef}>
      {items.map((item, i) => (
        <Card key={item.id} item={item} position={positions[i]} />
      ))}
    </group>
  );
}

function Card({ item, position }: { item: CardItem; position: THREE.Vector3 }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);

  // Make card face outward from center
  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.lookAt(0, 0, 0);
      meshRef.current.rotateY(Math.PI); // Face outward
    }
  }, [position]);

  // Load texture (image or video)
  const texture = useMemo(() => {
    if (item.videoSrc) {
      const video = document.createElement("video");
      video.src = item.videoSrc;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.play();
      const tex = new THREE.VideoTexture(video);
      tex.minFilter = THREE.LinearFilter;
      return tex;
    }
    if (item.imageSrc) {
      return new THREE.TextureLoader().load(item.imageSrc);
    }
    return null;
  }, [item]);

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      scale={hovered ? 1.1 : 1}
    >
      <planeGeometry args={[1.8, 1.0]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={hovered ? 1 : 0.85}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function SphereGallery({ items }: { items: CardItem[] }) {
  return (
    <div className="h-screen w-full bg-black relative">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 55 }}
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={["#000000"]} />
        <SphereOfCards items={items} radius={6} />
      </Canvas>

      {/* Navigation overlay */}
      <nav className="absolute top-6 left-6 right-6 flex justify-between items-center text-white/80 text-sm font-mono uppercase tracking-wider">
        <span className="font-bold text-lg">LOGO</span>
        <span>SOUND [OFF]</span>
        <button className="border border-white/30 px-4 py-2 rounded-full hover:bg-white/10">
          Let's Talk
        </button>
      </nav>

      <nav className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-8 text-white/60 text-sm font-mono uppercase">
        <a href="#work" className="hover:text-white">Work</a>
        <a href="#about" className="hover:text-white">About</a>
        <a href="#careers" className="hover:text-white">Careers</a>
      </nav>
    </div>
  );
}
```

### Usage with Video Tiles (Wellness Sphere)

```tsx
const wellnessTiles: CardItem[] = [
  { id: "ems", title: "EMS Sculpting", videoSrc: "/videos/tile-ems.mp4" },
  { id: "ice", title: "Ice Bath", videoSrc: "/videos/tile-ice.mp4" },
  { id: "sauna", title: "Infrared Sauna", videoSrc: "/videos/tile-sauna.mp4" },
  { id: "rlt", title: "Red Light Therapy", videoSrc: "/videos/tile-rlt.mp4" },
  { id: "cryo", title: "Cryo Facial", videoSrc: "/videos/tile-cryo.mp4" },
  { id: "hifu", title: "HIFU", videoSrc: "/videos/tile-hifu.mp4" },
  // ... more tiles
];

<SphereGallery items={wellnessTiles} />
```

### Performance Notes

- Video textures are GPU-intensive — limit to 12-16 simultaneous videos
- Use low-res videos (480p) for tiles, they appear small on the sphere
- Pause videos for cards facing away from camera (dot product check)
- Preload videos with `<link rel="preload">` for smooth start
- On mobile: replace with a flat grid or carousel (no WebGL sphere)
