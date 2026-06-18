import { useEffect, useRef } from "react";
import { Particle } from "../types";

interface ParticleSystemProps {
  burstTrigger: number; // Increment to trigger a golden splash
}

export default function ParticleSystem({ burstTrigger }: ParticleSystemProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const nextIdRef = useRef<number>(0);

  // Initialize and run animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      } else {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Initial lazily floating default background particles
    const createAmbientParticle = (yPos?: number): Particle => {
      return {
        id: nextIdRef.current++,
        x: Math.random() * canvas.width,
        y: yPos !== undefined ? yPos : Math.random() * canvas.height,
        size: Math.random() * 2.5 + 0.5,
        speedY: -(Math.random() * 0.6 + 0.2), // slow upward motion
        speedX: (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.5 + 0.1,
        scaleSpeed: (Math.random() - 0.5) * 0.002
      };
    };

    // Populate initially
    for (let i = 0; i < 40; i++) {
      particlesRef.current.push(createAmbientParticle());
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Render & update particles
      particlesRef.current = particlesRef.current.map((p) => {
        const nextY = p.y + p.speedY;
        const nextX = p.x + p.speedX;
        let opacity = p.opacity + p.scaleSpeed;

        if (opacity < 0.01) opacity = 0.05;
        if (opacity > 0.8) opacity = 0.7;

        return {
          ...p,
          x: nextX,
          y: nextY,
          opacity
        };
      });

      // Filter out-of-bounds particles and faded-out particles
      particlesRef.current = particlesRef.current.filter((p) => {
        const inside = p.x >= 0 && p.x <= canvas.width && p.y >= -10 && p.y <= canvas.height + 10;
        return inside;
      });

      // Replace ambient particles
      while (particlesRef.current.filter(p => Math.abs(p.speedY) < 1).length < 40) {
        particlesRef.current.push(createAmbientParticle(canvas.height + 5));
      }

      // Draw particles (Golden glow embers)
      particlesRef.current.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        
        // Golden palette
        const r = 251; // Amber yellow
        const g = Math.floor(191 + Math.random() * 20); // Warm shades of gold
        const b = 36;
        
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.opacity})`;
        
        // Add minimal soft drop glow to larger particles
        if (p.size > 2) {
          ctx.shadowColor = `rgba(251, 191, 36, 0.4)`;
          ctx.shadowBlur = 10;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fill();
      });

      // Reset shadow blur
      ctx.shadowBlur = 0;

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Trigger burst when parent increments burstTrigger
  useEffect(() => {
    if (burstTrigger === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = canvas.width;
    const height = canvas.height;
    
    // We want the burst to originate from around the bottle (center-ish)
    const centerX = width / 2;
    const centerY = height * 0.55; // aligned with bottle container height

    // Create 30-40 high-speed burst particles spraying outward
    const burstParticles: Particle[] = Array.from({ length: 35 }).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 2.5; // Fast burst speed
      
      return {
        id: nextIdRef.current++,
        x: centerX + (Math.random() - 0.5) * 30, // centered on bottle
        y: centerY + (Math.random() - 0.5) * 60,
        size: Math.random() * 3.5 + 1.2,
        speedY: Math.sin(angle) * speed - 0.8, // slight upward bias
        speedX: Math.cos(angle) * speed,
        opacity: 0.95,
        scaleSpeed: -(Math.random() * 0.02 + 0.015) // fades out fast
      };
    });

    particlesRef.current = [...particlesRef.current, ...burstParticles];
  }, [burstTrigger]);

  return (
    <canvas
      ref={canvasRef}
      id="magical-particles-stage"
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
    />
  );
}
