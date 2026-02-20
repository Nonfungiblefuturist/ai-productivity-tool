"use client";

import { useEffect, useState } from "react";

interface Particle {
  id: number;
  x: number;
  delay: number;
  color: string;
  size: number;
  rotation: number;
}

interface CelebrationProps {
  active: boolean;
  onComplete?: () => void;
}

const colors = [
  "#6366f1", // primary indigo
  "#8b5cf6", // purple
  "#a855f7", // violet
  "#f97316", // coral
  "#fb923c", // orange
  "#fbbf24", // yellow
  "#34d399", // emerald
  "#60a5fa", // blue
];

export function Celebration({ active, onComplete }: CelebrationProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    if (active) {
      // Generate confetti particles
      const newParticles: Particle[] = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.3,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 6 + Math.random() * 8,
        rotation: Math.random() * 360,
      }));
      setParticles(newParticles);
      setShowText(true);

      // Clear after animation
      const timer = setTimeout(() => {
        setParticles([]);
        setShowText(false);
        onComplete?.();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [active, onComplete]);

  if (!active && particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {/* Celebration Text */}
      {showText && (
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-scale-in">
          <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary-500 via-purple-500 to-accent-coral bg-clip-text text-transparent">
            ✨ Done! ✨
          </div>
        </div>
      )}

      {/* Confetti Particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute top-0 confetti"
          style={{
            left: `${particle.x}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${1 + Math.random() * 0.5}s`,
          }}
        >
          <div
            className="rounded-sm"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              transform: `rotate(${particle.rotation}deg)`,
            }}
          />
        </div>
      ))}

      {/* Sparkles */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-pulse-soft"
            style={{
              width: "4px",
              height: "4px",
              backgroundColor: colors[i % colors.length],
              borderRadius: "50%",
              transform: `rotate(${i * 60}deg) translateX(${40 + Math.random() * 20}px)`,
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
