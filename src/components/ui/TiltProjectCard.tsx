import React, { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";

interface TiltProjectCardProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export function TiltProjectCard({
  children,
  onClick,
  className = "",
}: TiltProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 24 });

  const warmSheen = useMotionTemplate`radial-gradient(360px circle at ${glareX}% ${glareY}%, rgba(200, 168, 107, 0.14), transparent 65%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateX.set((0.5 - py) * 12);
    rawRotateY.set((px - 0.5) * 12);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  return (
    <div style={{ perspective: 1000 }}>
      <motion.div
        ref={cardRef}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileTap={{ scale: 0.985 }}
        className={`group relative cursor-pointer rounded-2xl border border-[#2C2824] bg-[#1A1816] p-5 transition-colors duration-300 hover:border-[#C8A86B]/50 ${className}`}
      >
        {/* Warm directional brass reflection */}
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: warmSheen }}
        />

        {/* Inner content pushed slightly forward in 3D space */}
        <div style={{ transform: "translateZ(24px)" }} className="relative z-10">
          {children}
        </div>
      </motion.div>
    </div>
  );
}