"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";

interface TatweerLogo3DTiltProps {
  src?: string;
  subtitle?: string;
  className?: string;
}

const MAX_TILT_DEG = 12;

export default function TatweerLogo3DTilt({
  src = "/images/tatweer-logo-3d.png",
  subtitle = "AI & DIGITAL TRANSFORMATION",
  className = "",
}: TatweerLogo3DTiltProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 38, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width; // 0..1
    const relY = (e.clientY - rect.top) / rect.height; // 0..1
    const normX = (relX - 0.5) * 2; // -1..1
    const normY = (relY - 0.5) * 2; // -1..1

    setTilt({
      rotateX: Number((-normY * MAX_TILT_DEG).toFixed(2)),
      rotateY: Number((normX * MAX_TILT_DEG).toFixed(2)),
    });
    setGlare({
      x: Math.round(relX * 100),
      y: Math.round(relY * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setGlare((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${className}`}
    >
      {/* Interactive 3D Perspective Stage */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ perspective: "1000px" }}
        className="w-full max-w-[260px] sm:max-w-[320px] lg:max-w-[420px] aspect-square flex items-center justify-center cursor-default"
      >
        {/* Continuous Gentle Floating Wrapper */}
        <div className="animate-tatweer-float w-full h-full flex items-center justify-center">
          {/* 3D Mouse-Tilt Card */}
          <div
            className="relative w-full h-full flex items-center justify-center"
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              transition: glare.active
                ? "transform 120ms ease-out"
                : "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
              maskImage: "radial-gradient(circle, black 55%, transparent 82%)",
              WebkitMaskImage:
                "radial-gradient(circle, black 55%, transparent 82%)",
            }}
          >
            <Image
              src={src}
              alt="Tatweer 3D Logo"
              width={420}
              height={420}
              priority
              unoptimized
              draggable={false}
              className="w-full h-full object-contain pointer-events-none select-none"
            />

            {/* Subtle Studio Light Glare / Sheen Following Cursor */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: glare.active ? 1 : 0,
                background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(186, 230, 253, 0.22) 0%, rgba(255, 255, 255, 0.09) 28%, transparent 62%)`,
                mixBlendMode: "screen",
              }}
            />
          </div>
        </div>
      </div>

      {subtitle && (
        <p className="mt-2 tracking-[0.22em] text-xs text-slate-300/80 uppercase font-medium">
          {subtitle}
        </p>
      )}
    </div>
  );
}
