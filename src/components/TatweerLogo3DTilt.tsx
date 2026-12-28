"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";

interface TatweerLogo3DTiltProps {
  src?: string;
  subtitle?: string;
  className?: string;
}

const MAX_TILT_DEG = 10;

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
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const normX = (relX - 0.5) * 2;
    const normY = (relY - 0.5) * 2;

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
        className="relative w-full max-w-[280px] sm:max-w-[340px] lg:max-w-[380px] aspect-square flex items-center justify-center"
      >
        {/* Soft Deep-Navy & Sky Ambient Halo so the 3D Emblem Blends Seamlessly Over Detailed Backgrounds */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-full bg-[#040d21]/65 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-10 rounded-full bg-sky-500/15 blur-3xl"
        />

        {/* Gentle Continuous Floating Wrapper */}
        <div className="animate-tatweer-float w-full h-full flex items-center justify-center">
          {/* 3D Tilt Layer with Smooth Radial Feather Mask (Zero Rectangular Box) */}
          <div
            className="relative w-full h-full flex items-center justify-center"
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              transition: glare.active
                ? "transform 120ms ease-out"
                : "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
              maskImage:
                "radial-gradient(ellipse 72% 70% at 50% 52%, black 62%, transparent 94%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 72% 70% at 50% 52%, black 62%, transparent 94%)",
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
              className="w-full max-w-[380px] aspect-square object-contain pointer-events-none select-none"
            />

            {/* Subtle Studio Light Glare Following Cursor */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: glare.active ? 1 : 0,
                background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(186, 230, 253, 0.22) 0%, rgba(255, 255, 255, 0.08) 26%, transparent 60%)`,
                mixBlendMode: "screen",
              }}
            />
          </div>
        </div>
      </div>

      {subtitle && (
        <p className="-mt-2 sm:-mt-3 tracking-[0.26em] text-[11px] sm:text-xs text-slate-200/90 uppercase font-semibold drop-shadow-[0_2px_10px_rgba(4,12,31,0.9)]">
          {subtitle}
        </p>
      )}
    </div>
  );
}
