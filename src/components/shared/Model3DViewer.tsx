import { useEffect, useRef, useState } from "react";
import { Box, Maximize2, Minimize2, RotateCw, AlertTriangle, Loader2 } from "lucide-react";

export interface Model3DViewerProps {
  title: string;
  description?: string;
  sourceType: "glb_upload" | "gltf_upload" | "external_url" | "sketchfab";
  modelUrl?: string;
  embedUrl?: string;
  posterImage?: string;
  autoRotate?: boolean;
  enableZoom?: boolean;
  allowFullscreen?: boolean;
  displaySize?: "compact" | "standard" | "wide" | "showcase";
  fallbackText?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<Model3DViewerProps["displaySize"]>, string> = {
  compact: "h-64",
  standard: "h-80 sm:h-96",
  wide: "h-96 sm:h-[460px]",
  showcase: "h-[440px] sm:h-[540px]",
};

export function Model3DViewer({
  title,
  description,
  sourceType,
  modelUrl,
  embedUrl,
  posterImage,
  autoRotate = true,
  enableZoom = true,
  allowFullscreen = true,
  displaySize = "standard",
  fallbackText = "Interactive 3D view is unavailable on this device.",
  className = "",
}: Model3DViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(!posterImage);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [rotating, setRotating] = useState(autoRotate);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!activated || sourceType === "sketchfab") return;
    if (!modelUrl || !canvasHostRef.current) return;

    const host = canvasHostRef.current;
    const targetModelUrl = modelUrl;
    let disposed = false;
    let animFrame = 0;
    const cleanupFns: Array<() => void> = [];

    async function initThree() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");

        if (disposed || !canvasHostRef.current) return;

        const prefersReduced =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const width = host.clientWidth || 640;
        const height = host.clientHeight || 380;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.set(2.4, 1.8, 3.2);

        const ambient = new THREE.AmbientLight(0xffffff, 1.35);
        scene.add(ambient);
        const keyLight = new THREE.DirectionalLight(0xfff5e0, 1.6);
        keyLight.position.set(4, 6, 4);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.85);
        rimLight.position.set(-4, 2, -4);
        scene.add(rimLight);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.enableZoom = enableZoom;
        controls.autoRotate = rotating && !prefersReduced;
        controls.autoRotateSpeed = 1.6;

        const loader = new GLTFLoader();
        loader.load(
          targetModelUrl,
          (gltf) => {
            if (disposed) return;
            const root = gltf.scene;
            const box = new THREE.Box3().setFromObject(root);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 2.1 / maxDim;
            root.scale.setScalar(scale);
            root.position.sub(center.multiplyScalar(scale));
            scene.add(root);
            setLoading(false);
          },
          undefined,
          () => {
            if (!disposed) {
              setErrorMsg(fallbackText);
              setLoading(false);
            }
          },
        );

        const onResize = () => {
          if (!host || disposed) return;
          const w = host.clientWidth || 640;
          const h = host.clientHeight || 380;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize);

        const tick = () => {
          if (disposed) return;
          controls.autoRotate = rotating && !prefersReduced;
          controls.update();
          renderer.render(scene, camera);
          animFrame = requestAnimationFrame(tick);
        };
        tick();

        cleanupFns.push(() => {
          window.removeEventListener("resize", onResize);
          cancelAnimationFrame(animFrame);
          controls.dispose();
          renderer.dispose();
          host.innerHTML = "";
        });
      } catch {
        if (!disposed) {
          setErrorMsg(fallbackText);
          setLoading(false);
        }
      }
    }

    initThree();
    return () => {
      disposed = true;
      cleanupFns.forEach((fn) => fn());
    };
  }, [activated, enableZoom, fallbackText, modelUrl, rotating, sourceType]);

  const toggleFullscreen = async () => {
    if (!allowFullscreen || !containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  const heightClass = isFullscreen ? "h-screen" : SIZE_CLASSES[displaySize];

  return (
    <div
      ref={containerRef}
      className={`rounded-xl border border-white/15 bg-[#0F1624] text-white overflow-hidden ${className}`}
    >
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-[#172235]">
        <div className="flex items-center gap-2 min-w-0">
          <Box className="h-4 w-4 text-[#C99A2E] shrink-0" />
          <span className="text-xs sm:text-sm font-semibold truncate">{title}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {sourceType !== "sketchfab" && activated && (
            <button
              type="button"
              onClick={() => setRotating((r) => !r)}
              className="px-2 py-1 rounded text-[11px] font-medium border border-white/15 hover:bg-white/10 flex items-center gap-1"
              title="Toggle rotation"
            >
              <RotateCw className="h-3 w-3" />
              <span className="hidden sm:inline">{rotating ? "Pause" : "Rotate"}</span>
            </button>
          )}
          {allowFullscreen && (
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-1.5 rounded border border-white/15 hover:bg-white/10"
              aria-label={isFullscreen ? "Exit fullscreen" : "Open fullscreen"}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      <div className={`relative w-full ${heightClass} bg-[#0B111E]`}>
        {!activated ? (
          <button
            type="button"
            onClick={() => setActivated(true)}
            className="w-full h-full relative flex flex-col items-center justify-center gap-3 group"
          >
            {posterImage && (
              <img
                src={posterImage}
                alt={title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
              />
            )}
            <span className="relative z-10 px-4 py-2.5 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold flex items-center gap-2 shadow-lg">
              <Box className="h-4 w-4" />
              <span>Load Interactive 3D View</span>
            </span>
          </button>
        ) : sourceType === "sketchfab" && embedUrl ? (
          <iframe
            title={title}
            src={embedUrl}
            className="w-full h-full border-0"
            allow="autoplay; fullscreen; xr-spatial-tracking"
            loading="lazy"
          />
        ) : errorMsg ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-2 text-slate-300">
            <AlertTriangle className="h-6 w-6 text-amber-400" />
            <p className="text-sm">{errorMsg}</p>
          </div>
        ) : (
          <>
            <div ref={canvasHostRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0B111E]/75 pointer-events-none">
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <Loader2 className="h-4 w-4 animate-spin text-[#C99A2E]" />
                  <span>Loading 3D asset...</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {description && (
        <div className="px-4 py-2.5 border-t border-white/10 text-xs text-slate-400">
          {description}
        </div>
      )}
    </div>
  );
}
