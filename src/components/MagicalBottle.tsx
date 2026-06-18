import { motion } from "motion/react";
import { useState } from "react";
import { MOTIVATIONAL_QUOTES } from "../data/quotes";

interface MagicalBottleProps {
  onDraw: () => void;
  isDrawing: boolean;
  notesLeft: number;
}

export default function MagicalBottle({ onDraw, isDrawing, notesLeft }: MagicalBottleProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Custom shakiness animation for the bottle on click
  const bottleShakeVariants = {
    idle: {
      y: [0, -6, 0],
      rotate: [0, 0.5, -0.5, 0],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }
    },
    shake: {
      rotate: [0, -12, 10, -10, 8, -6, 4, -2, 0],
      y: [0, -15, 12, -8, 6, -3, 2, 0],
      transition: {
        duration: 0.85,
        ease: "easeInOut"
      }
    }
  };

  // Generate little mock rolls tucked at the bottom
  const mockRolls = [
    { x: 74, y: 155, rotate: -25, color: "#f4ebd0" },
    { x: 88, y: 162, rotate: 18, color: "#e8dcbe" },
    { x: 102, y: 158, rotate: -5, color: "#fbbf24" }, // Golden ribbon roll
    { x: 114, y: 163, rotate: 33, color: "#fbf7ee" },
    { x: 130, y: 154, rotate: -15, color: "#e8dcbe" },
    { x: 142, y: 159, rotate: 12, color: "#fbbf24" },
    { x: 80, y: 142, rotate: 45, color: "#fbf7ee" },
    { x: 108, y: 140, rotate: -35, color: "#f4ebd0" },
    { x: 124, y: 144, rotate: 10, color: "#fbf7ee" },
    { x: 95, y: 128, rotate: -12, color: "#fbbf24" },
    { x: 115, y: 129, rotate: 22, color: "#f4ebd0" },
  ];

  // We only show a number of small scrolls proportional to how many notes are left (visual representation!)
  const visibleRollsCount = Math.max(1, Math.min(mockRolls.length, Math.ceil((notesLeft / MOTIVATIONAL_QUOTES.length) * mockRolls.length)));
  const displayedRolls = mockRolls.slice(0, visibleRollsCount);

  return (
    <div 
      id="bottle-container"
      className="relative flex flex-col items-center justify-center select-none"
    >
      {/* Background radial glowing aura behind the bottle */}
      <div 
        className={`absolute w-72 h-72 rounded-full blur-3xl transition-all duration-1000 pointer-events-none -z-10 ${
          isDrawing 
            ? "bg-[#d4af37]/35 scale-125" 
            : isHovered 
              ? "bg-[#d4af37]/15 scale-110" 
              : "bg-[#d4af37]/5 scale-100"
        }`}
      />

      {/* Main glass bottle interactive body */}
      <motion.button
        id="interactive-bottle-button"
        onClick={() => {
          if (!isDrawing) {
            onDraw();
          }
        }}
        disabled={isDrawing}
        variants={bottleShakeVariants}
        animate={isDrawing ? "shake" : "idle"}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        whileTap={{ scale: 0.96 }}
        className="relative block max-w-[240px] md:max-w-[270px] aspect-[1/1.5] bg-transparent border-0 cursor-pointer outline-none focus:outline-none select-none active:scale-95 transition-shadow"
        aria-label="افتتاح زجاجة المقولات"
      >
        <svg
          viewBox="0 0 220 300"
          className="w-full h-full drop-shadow-2xl overflow-visible"
        >
          {/* Defs for gradients */}
          <defs>
            {/* Glass linear gradient highlights */}
            <linearGradient id="glass-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.05" />
              <stop offset="70%" stopColor="#000000" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#d4af37" stopOpacity="0.15" />
            </linearGradient>

            {/* Inner magical potion liquid/smoke glow */}
            <radialGradient id="magic-glow" cx="50%" cy="60%" r="50%">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0.45" />
              <stop offset="40%" stopColor="#aa841f" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>

            {/* Glass reflections */}
            <linearGradient id="glass-reflection" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="15%" stopColor="#ffffff" stopOpacity="0.03" />
              <stop offset="85%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="95%" stopColor="#ffffff" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* BACK LAYER GLOW */}
          <circle cx="110" cy="150" r="70" fill="url(#magic-glow)" />

          {/* CORK CAP */}
          <path
            d="M92 40 L128 40 L123 58 L97 58 Z"
            fill="#63442a"
            stroke="#2c1d12"
            strokeWidth="1.5"
          />
          <path
            d="M95 30 L125 30 L125 40 L95 40 Z"
            fill="#7b5535" /* Top cap handle */
            stroke="#2c1d12"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* BOTTLE neck support gold ring */}
          <rect
            x="90"
            y="58"
            width="40"
            height="8"
            rx="3"
            fill="#d4af37"
            stroke="#8c6c18"
            strokeWidth="1"
          />

          {/* INNER STORAGE SPACE WITH ROLL COILS */}
          {/* Little glowing core inside bottle */}
          <circle
            cx="110"
            cy="150"
            r="45"
            fill="#d4af37"
            opacity={isDrawing ? "0.25" : isHovered ? "0.15" : "0.08"}
            className="transition-opacity duration-300"
          />

          {/* Scrolls inside bottle */}
          {displayedRolls.map((roll, idx) => (
            <g
              key={idx}
              transform={`translate(${roll.x}, ${roll.y}) rotate(${roll.rotate})`}
              opacity="0.85"
            >
              {/* Rolled paper cylinder */}
              <rect
                x="-12"
                y="-6"
                width="24"
                height="12"
                rx="3"
                fill={roll.color === "#fbbf24" ? "#d4af37" : roll.color}
                stroke="#63442a"
                strokeWidth="1"
              />
              {/* Ribbon around roll */}
              <rect
                x="-2"
                y="-6"
                width="4"
                height="12"
                fill="#aa841f"
              />
              {/* Vintage inner scroll core shade */}
              <circle cx="-10" cy="0" r="3" fill="#63442a" opacity="0.3" />
              <circle cx="10" cy="0" r="3" fill="#63442a" opacity="0.3" />
            </g>
          ))}

          {/* PRIMARY BOTTLE GLASS SHAPE outline */}
          {/* Standard Apothecary bottle shape path with premium drop shadow style */}
          <path
            d="M 94 65
               L 94 100
               C 94 110, 60 115, 60 145
               L 60 215
               C 60 235, 75 250, 110 250
               C 145 250, 160 235, 160 215
               L 160 145
               C 160 115, 126 110, 126 100
               L 126 65
               Z"
            fill="url(#glass-grad)"
            stroke="rgba(212, 175, 55, 0.45)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* GLASS REFLECTIONS LAYERS OVER */}
          <path
            d="M 94 65
               L 94 100
               C 94 110, 60 115, 60 145
               L 60 215
               C 60 235, 75 250, 110 250
               C 145 250, 160 235, 160 215
               L 160 145
               C 160 115, 126 110, 126 100
               L 126 65
               Z"
            fill="url(#glass-reflection)"
            stroke="none"
            pointerEvents="none"
          />

          {/* Highlight glare white curved curves */}
          <path
            d="M 68 145 Q 68 123, 90 112"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.35"
          />
          <path
            d="M 67 155 L 67 195"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.18"
          />

          {/* Liquid level / particle steam emanating from bottle top neck opening */}
          <path
            d="M 99 65 L 121 65"
            stroke="#d4af37"
            strokeWidth="3"
            strokeLinecap="round"
            opacity={isHovered || isDrawing ? "1" : "0.5"}
          />
        </svg>

        {/* Visual glow prompt indicator */}
        <div 
          className={`absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-1.5 text-[11px] font-bold tracking-wider uppercase transition-all duration-300 pointer-events-none flex items-center gap-1.5 ${
            isDrawing
              ? "bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40 opacity-0 scale-90"
              : isHovered
                ? "bg-[#d4af37]/30 text-white border border-[#d4af37]/50 shadow-lg shadow-[#d4af37]/20 opacity-100 scale-100"
                : "bg-white/5 text-[#d4af37]/80 border border-white/10 opacity-90 scale-95"
          }`}
        >
          <span className="relative flex h-2 w-2">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d4af37] opacity-75 ${isDrawing ? "hidden" : ""}`}></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#d4af37]"></span>
          </span>
          انقر للسحب
        </div>
      </motion.button>

      {/* Floating particles rising out of neck when hovered or clicked */}
      <div className="absolute top-[40px] left-1/2 -translate-x-1/2 w-4 h-6 pointer-events-none overflow-visible">
        {(isHovered || isDrawing) && (
          <div className="relative w-full h-full">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#d4af37] animate-ping opacity-60 delay-75" />
            <div className="absolute top-[-8px] left-1 w-1 h-1 rounded-full bg-[#d4af37] animate-bounce opacity-70" />
            <div className="absolute top-[-16px] left-[-4px] w-1.2 h-1.2 rounded-full bg-[#d4af37] animate-pulse opacity-50" />
          </div>
        )}
      </div>

      {/* Shadow layer underneath the bottle */}
      <div 
        className={`w-32 h-4 rounded-full bg-black/40 blur-md transition-all duration-300 ${
          isDrawing 
            ? "scale-90 opacity-40 translate-y-2" 
            : isHovered 
              ? "scale-105 opacity-60" 
              : "scale-100 opacity-50"
        }`}
      />
    </div>
  );
}
