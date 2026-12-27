import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useCmsRuntime } from "../shared/DesignSystemProvider";

interface HeroVisualProps {
  mediaUrl?: string;
  mediaAlt?: string;
}

export function HeroArchitectureVisual({ mediaUrl, mediaAlt }: HeroVisualProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [pointerHint, setPointerHint] = useState({ x: 0, y: 0 });
  const prefersReduced = useReducedMotion();
  const { design } = useCmsRuntime();
  const motionAllowed = design.animationsEnabled && !prefersReduced;

  const { scrollY } = useScroll();
  const scrollScale = useTransform(scrollY, [0, 520], [1, 1.08]);
  const scrollRotateY = useTransform(scrollY, [0, 520], [0, 16]);

  useEffect(() => {
    if (mediaUrl) return;
    if (!canvasHostRef.current) return;

    const host = canvasHostRef.current;
    let disposed = false;
    let frameId = 0;
    const cleanups: Array<() => void> = [];

    async function mountThreeOrb() {
      try {
        const THREE = await import("three");
        if (disposed || !canvasHostRef.current) return;

        const width = host.clientWidth || 500;
        const height = host.clientHeight || 460;

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
        camera.position.set(0, 0, 5.4);

        const root = new THREE.Group();
        scene.add(root);

        // Outer crystalline wireframe icosahedron
        const outerGeo = new THREE.IcosahedronGeometry(1.52, 1);
        const outerWire = new THREE.WireframeGeometry(outerGeo);
        const outerMat = new THREE.LineBasicMaterial({
          color: 0x60a5fa,
          transparent: true,
          opacity: 0.45,
        });
        const outerMesh = new THREE.LineSegments(outerWire, outerMat);
        root.add(outerMesh);

        // Inner warm gold faceted polyhedron
        const innerGeo = new THREE.IcosahedronGeometry(0.86, 0);
        const innerWire = new THREE.WireframeGeometry(innerGeo);
        const innerMat = new THREE.LineBasicMaterial({
          color: 0xc99a2e,
          transparent: true,
          opacity: 0.72,
        });
        const innerMesh = new THREE.LineSegments(innerWire, innerMat);
        root.add(innerMesh);

        // Solid translucent core sphere
        const coreGeo = new THREE.IcosahedronGeometry(0.62, 2);
        const coreMat = new THREE.MeshBasicMaterial({
          color: 0x2563eb,
          transparent: true,
          opacity: 0.16,
          wireframe: false,
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        root.add(coreMesh);

        // Dual tilted orbital rings
        const ring1Geo = new THREE.TorusGeometry(2.1, 0.012, 8, 96);
        const ring1Mat = new THREE.MeshBasicMaterial({
          color: 0x3b82f6,
          transparent: true,
          opacity: 0.42,
        });
        const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
        ring1.rotation.set(Math.PI / 3.1, 0.4, 0);
        root.add(ring1);

        const ring2Geo = new THREE.TorusGeometry(2.35, 0.01, 8, 96);
        const ring2Mat = new THREE.MeshBasicMaterial({
          color: 0xc99a2e,
          transparent: true,
          opacity: 0.32,
        });
        const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
        ring2.rotation.set(-Math.PI / 3.6, -0.5, 0.4);
        root.add(ring2);

        // Floating luminous satellite nodes along orbits
        const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
        const nodeMatBlue = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
        const nodeMatGold = new THREE.MeshBasicMaterial({ color: 0xfde68a });

        const sat1 = new THREE.Mesh(nodeGeo, nodeMatBlue);
        const sat2 = new THREE.Mesh(nodeGeo, nodeMatGold);
        const sat3 = new THREE.Mesh(nodeGeo, nodeMatBlue);
        root.add(sat1, sat2, sat3);

        // Ambient field particles
        const pCount = 90;
        const pPos = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount; i++) {
          const r = 1.9 + Math.random() * 1.4;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
          pPos[i * 3 + 2] = r * Math.cos(phi);
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({
          color: 0x93c5fd,
          size: 0.035,
          transparent: true,
          opacity: 0.65,
        });
        const particles = new THREE.Points(pGeo, pMat);
        root.add(particles);

        const targetPointer = { x: 0, y: 0 };
        const currentPointer = { x: 0, y: 0 };

        const onPointerMove = (e: MouseEvent) => {
          const rect = host.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
          targetPointer.x = Math.max(-1, Math.min(1, nx));
          targetPointer.y = Math.max(-1, Math.min(1, ny));
        };

        window.addEventListener("mousemove", onPointerMove, { passive: true });

        const onResize = () => {
          if (disposed || !host) return;
          const w = host.clientWidth || 500;
          const h = host.clientHeight || 460;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize);

        let elapsed = 0;
        const animate = () => {
          if (disposed) return;
          const scrollOffset =
            typeof window !== "undefined" ? Math.min(window.scrollY / 600, 1.5) : 0;

          if (motionAllowed) {
            elapsed += 0.008;
            currentPointer.x += (targetPointer.x - currentPointer.x) * 0.06;
            currentPointer.y += (targetPointer.y - currentPointer.y) * 0.06;
          }

          outerMesh.rotation.y = elapsed * 0.45 + currentPointer.x * 0.5 + scrollOffset * 0.9;
          outerMesh.rotation.x = elapsed * 0.22 - currentPointer.y * 0.4;

          innerMesh.rotation.y = -elapsed * 0.7 - currentPointer.x * 0.35;
          innerMesh.rotation.z = elapsed * 0.35;

          ring1.rotation.z = elapsed * 0.4;
          ring2.rotation.z = -elapsed * 0.32;
          particles.rotation.y = elapsed * 0.15 + scrollOffset * 0.4;

          sat1.position.set(
            Math.cos(elapsed * 1.4) * 2.1,
            Math.sin(elapsed * 1.4) * 1.05,
            Math.sin(elapsed * 1.4) * 1.6,
          );
          sat2.position.set(
            Math.cos(-elapsed * 1.1 + 2) * 2.3,
            Math.sin(-elapsed * 1.1 + 2) * 1.4,
            Math.cos(-elapsed * 1.1 + 2) * 0.9,
          );
          sat3.position.set(
            Math.sin(elapsed * 0.9 + 4) * 1.55,
            Math.cos(elapsed * 0.9 + 4) * 1.55,
            Math.cos(elapsed * 0.9 + 4) * 1.2,
          );

          root.rotation.x = currentPointer.y * 0.18;
          root.rotation.y = currentPointer.x * 0.22;

          renderer.render(scene, camera);
          frameId = requestAnimationFrame(animate);
        };
        animate();

        cleanups.push(() => {
          window.removeEventListener("mousemove", onPointerMove);
          window.removeEventListener("resize", onResize);
          cancelAnimationFrame(frameId);
          outerGeo.dispose();
          outerWire.dispose();
          outerMat.dispose();
          innerGeo.dispose();
          innerWire.dispose();
          innerMat.dispose();
          coreGeo.dispose();
          coreMat.dispose();
          ring1Geo.dispose();
          ring1Mat.dispose();
          ring2Geo.dispose();
          ring2Mat.dispose();
          nodeGeo.dispose();
          nodeMatBlue.dispose();
          nodeMatGold.dispose();
          pGeo.dispose();
          pMat.dispose();
          renderer.dispose();
          host.innerHTML = "";
        });
      } catch {
        if (!disposed) setWebglFailed(true);
      }
    }

    mountThreeOrb();
    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
    };
  }, [mediaUrl, motionAllowed]);

  if (mediaUrl) {
    return (
      <motion.div
        style={motionAllowed ? { scale: scrollScale } : undefined}
        className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#17243A] shadow-2xl group"
      >
        <img
          src={mediaUrl}
          alt={mediaAlt || "Aibility showcase"}
          className="w-full h-[380px] sm:h-[450px] object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={hostRef}
      style={motionAllowed ? { scale: scrollScale, rotate: scrollRotateY } : undefined}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPointerHint({
          x: ((e.clientX - r.left) / r.width) * 100,
          y: ((e.clientY - r.top) / r.height) * 100,
        });
      }}
      className="relative h-[360px] sm:h-[440px] lg:h-[490px] w-full flex items-center justify-center select-none"
    >
      {/* Ambient radial glow anchored behind the 3D crystal */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none rounded-full blur-3xl opacity-70 transition-all duration-300"
        style={{
          background: `radial-gradient(circle at ${pointerHint.x || 50}% ${pointerHint.y || 50}%, rgba(59, 107, 255, 0.28), rgba(201, 154, 46, 0.14) 45%, transparent 72%)`,
        }}
      />

      {!webglFailed ? (
        <div
          ref={canvasHostRef}
          aria-label="Interactive 3D intelligence crystal"
          className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing"
        />
      ) : (
        <svg
          viewBox="0 0 360 360"
          className="relative z-10 w-72 h-72 sm:w-88 sm:h-88 text-[#3B6BFF]"
          fill="none"
          aria-label="Intelligence geometry visual"
        >
          <circle cx="180" cy="180" r="140" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="6 6" />
          <circle cx="180" cy="180" r="95" stroke="#C99A2E" strokeOpacity="0.55" />
          <polygon points="180,62 280,145 242,268 118,268 80,145" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.08" />
          <polygon points="180,98 242,155 218,236 142,236 118,155" stroke="#C99A2E" strokeWidth="1.25" />
        </svg>
      )}
    </motion.div>
  );
}
