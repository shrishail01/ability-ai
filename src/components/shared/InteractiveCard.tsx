import React, { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useCmsRuntime } from "./DesignSystemProvider";

interface InteractiveCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  tiltStrength?: number;
  onClick?: () => void;
}

export function InteractiveCard({
  children,
  className = "",
  spotlightColor = "rgba(201, 154, 46, 0.16)",
  tiltStrength = 5,
  onClick,
}: InteractiveCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { design } = useCmsRuntime();
  const prefersReduced = useReducedMotion();
  const motionAllowed = design.animationsEnabled && !prefersReduced;

  const [coords, setCoords] = useState({ x: 50, y: 50, rx: 0, ry: 0, hovering: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!motionAllowed || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const rx = ((py - 50) / 50) * -tiltStrength;
    const ry = ((px - 50) / 50) * tiltStrength;
    setCoords({ x: px, y: py, rx, ry, hovering: true });
  };

  const handleMouseLeave = () => {
    setCoords({ x: 50, y: 50, rx: 0, ry: 0, hovering: false });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transform:
          motionAllowed && coords.hovering
            ? `perspective(1000px) rotateX(${coords.rx}deg) rotateY(${coords.ry}deg) translateY(-4px)`
            : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: coords.hovering
          ? "transform 120ms ease-out, border-color 220ms ease, box-shadow 220ms ease"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease",
      }}
      className={`relative overflow-hidden ${className}`}
    >
      {motionAllowed && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: coords.hovering ? 1 : 0,
            background: `radial-gradient(420px circle at ${coords.x}% ${coords.y}%, ${spotlightColor}, transparent 65%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
}
