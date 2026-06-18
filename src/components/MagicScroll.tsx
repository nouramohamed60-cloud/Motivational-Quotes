import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Quote } from "../types";
import { Compass, Sparkles, Download } from "lucide-react";
import { toPng } from "html-to-image";

interface MagicScrollProps {
  quote: Quote | null;
  onReset: () => void;
  isOpen: boolean;
}

export default function MagicScroll({ quote, onReset, isOpen }: MagicScrollProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const exportCardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  if (!quote) return null;

  const downloadCard = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!exportCardRef.current) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(exportCardRef.current, {
        backgroundColor: 'transparent',
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = 'motivation-quote.png';
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Error exporting quote to image:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          id="scroll-overlay-wrapper"
          className="fixed inset-0 z-40 flex flex-col items-center justify-center p-4 bg-black/60 backdrop-blur-md"
        >
          {/* Subtle light highlight centered on scroll */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full bg-amber-500/10 blur-3xl pointer-events-none -z-10" />

          {/* Fall from top and rotate animation container for the scroll */}
          <motion.div
            initial={{ y: -150, opacity: 0, rotate: -8, scale: 0.85 }}
            animate={{ 
              y: 0, 
              opacity: 1, 
              rotate: 0, 
              scale: 1,
              transition: { 
                type: "spring", 
                damping: 18, 
                stiffness: 100, 
                mass: 0.8 
              } 
            }}
            exit={{ y: 200, opacity: 0, rotate: 5, scale: 0.9, transition: { duration: 0.35 } }}
            className="relative w-full max-w-lg flex flex-col items-center select-none"
          >
            {/* Ambient dust sparkles above scroll */}
            <div className="absolute -top-12 z-10 flex gap-1 justify-center w-full pointer-events-none animate-pulse">
              <Sparkles className="w-5 h-5 text-amber-400 opacity-60" />
            </div>

            {/* SCROLL ASSEMBLY LAYER: SIMULATES THE HORIZONTAL OPENING OF THE PARCHMENT */}
            <div 
              ref={cardRef}
              className="relative w-full flex items-center justify-center py-10 px-8 min-h-[300px]"
            >
              
              {/* 1. Underlying Parchment Paper Body with theme-defined border-left/right and creamy hex */}
              <motion.div
                initial={{ width: "40px", opacity: 0.5 }}
                animate={{ 
                  width: "100%", 
                  opacity: 1,
                  transition: { delay: 0.2, duration: 0.7, ease: "easeOut" } 
                }}
                className="absolute top-0 bottom-0 scroll-parchment-frosted rounded-[10px] overflow-hidden z-0"
              >
                {/* Vintage paper texture lines overlay */}
                <div 
                  className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay"
                  style={{
                    backgroundImage: `repeating-linear-gradient(0deg, #000, #000 1px, transparent 1px, transparent 12px)`
                  }}
                />
                {/* Side shadow vignettes simulate curling paper */}
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#e0d0b0]/30 to-transparent pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#e0d0b0]/30 to-transparent pointer-events-none" />
              </motion.div>

              {/* 2. Left Roller Spindle (wooden cylinder sliding left) */}
              <motion.div
                initial={{ left: "50%", x: "-50%" }}
                animate={{ 
                  left: "-12px",
                  x: "0%",
                  transition: { delay: 0.2, duration: 0.7, ease: "easeOut" } 
                }}
                className="absolute top-[-10px] bottom-[-10px] w-6 rounded-md bg-[#3e342a] shadow-xl border-x border-[#2c221a] flex flex-col justify-between items-center py-2 z-10"
              >
                {/* Spindle gold end caps */}
                <div className="w-7 h-2.5 rounded-sm bg-gradient-to-r from-[#d4af37] to-[#aa841f] border border-[#d4af37]/30 -mt-1 shadow" />
                {/* Vintage ribbon wrap detail */}
                <div className="w-6 h-5 bg-[#d4af37]/15 border-y border-stone-900" />
                <div className="w-7 h-2.5 rounded-sm bg-gradient-to-r from-[#d4af37] to-[#aa841f] border border-[#d4af37]/30 -mb-1 shadow" />
              </motion.div>

              {/* 3. Right Roller Spindle (wooden cylinder sliding right) */}
              <motion.div
                initial={{ right: "50%", x: "50%" }}
                animate={{ 
                  right: "-12px",
                  x: "0%",
                  transition: { delay: 0.2, duration: 0.7, ease: "easeOut" } 
                }}
                className="absolute top-[-10px] bottom-[-10px] w-6 rounded-md bg-[#3e342a] shadow-xl border-x border-[#2c221a] flex flex-col justify-between items-center py-2 z-10"
              >
                {/* Spindle gold end caps */}
                <div className="w-7 h-2.5 rounded-sm bg-gradient-to-r from-[#aa841f] to-[#d4af37] border border-[#d4af37]/30 -mt-1 shadow" />
                {/* Vintage ribbon wrap detail */}
                <div className="w-6 h-5 bg-[#d4af37]/15 border-y border-stone-900" />
                <div className="w-7 h-2.5 rounded-sm bg-gradient-to-r from-[#aa841f] to-[#d4af37] border border-[#d4af37]/30 -mb-1 shadow" />
              </motion.div>

              {/* 4. Scroll Content (fades in once parchment is wider) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  transition: { delay: 0.65, duration: 0.45 } 
                }}
                className="relative z-20 w-full text-center flex flex-col items-center justify-center p-3 md:p-6"
              >
                {/* Vintage Crest Motif in Gold */}
                <div className="flex items-center justify-center mb-4">
                  <div className="w-8 h-[1px] bg-[#8b6b4e]/20" />
                  <div className="text-[#8b6b4e] mx-3">
                    <Compass className="w-6 h-6 animate-spin-slow opacity-80" />
                  </div>
                  <div className="w-8 h-[1px] bg-[#8b6b4e]/20" />
                </div>

                {/* The Arabic Quote Body adjusted to #2a2118 */}
                <blockquote 
                  id="scroll-quote-text"
                  className="text-[#2a2118] text-xl md:text-3xl font-extrabold leading-relaxed tracking-wide px-2 md:px-6 custom-scroll overflow-y-auto max-h-[180px] text-center"
                  style={{ fontFamily: 'var(--font-sans)', direction: 'rtl' }}
                >
                  “{quote.text}”
                </blockquote>
              </motion.div>

              {/* 5. Download Quote Button (تحميل المقولة كصورة) */}
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.8 } }}
                id="download-quote-btn"
                onClick={downloadCard}
                disabled={isDownloading}
                className="absolute top-4 left-6 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2a2118]/5 hover:bg-[#2a2118]/15 disabled:opacity-50 disabled:cursor-not-allowed text-[#2a2118] transition-all cursor-pointer border border-[#2a2118]/10 text-xs font-bold active:scale-95"
                title="تحميل المقولة كصورة"
              >
                <Download className={`w-3.5 h-3.5 ${isDownloading ? 'animate-bounce' : ''}`} />
                <span>{isDownloading ? "جاري الحفظ..." : "حفظ الصورة"}</span>
              </motion.button>
            </div>

            {/* RESET / TRY AGAIN BUTTON ( جرّب تاني) matching requested theme outline shape */}
            {/* Animates in shortly after the scroll is fully revealed */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ 
                opacity: 1, 
                y: 0,
                transition: { delay: 1.1, duration: 0.3 } 
              }}
              className="mt-8 z-30"
            >
              <button
                id="reset-experience-button"
                onClick={onReset}
                className="group px-9 py-3.5 rounded-full font-bold text-md tracking-wider flex items-center justify-center gap-2.5 border border-[#d4af37] text-[#d4af37] bg-transparent hover:bg-[#d4af37] hover:text-black cursor-pointer shadow-xl transition-all duration-300"
              >
                <Compass className="w-4 h-4 group-hover:rotate-45 transition-transform duration-500" />
                <span>جرّب تاني</span>
              </button>
            </motion.div>
          </motion.div>

          {/* HIDDEN EXPORT CARD SPECIFICALLY CONFIGURED TO CAPTURE THE FULL HEIGHT UNLIMITED QUOTE */}
          <div 
            style={{ 
              position: 'fixed', 
              left: '-9999px', 
              top: '0px', 
              width: '512px', 
              opacity: 1, 
              visibility: 'visible', 
              pointerEvents: 'none',
              zIndex: -1000 
            }}
          >
            <div 
              ref={exportCardRef}
              className="relative w-full flex flex-col items-center justify-center py-10 px-8 min-h-[300px] select-none"
              style={{ backgroundColor: 'transparent' }}
            >
              {/* 1. Underlying Parchment Paper Body */}
              <div className="absolute inset-0 scroll-parchment-frosted rounded-[10px] overflow-hidden z-0">
                {/* Vintage paper texture lines overlay */}
                <div 
                  className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay"
                  style={{
                    backgroundImage: `repeating-linear-gradient(0deg, #000, #000 1px, transparent 1px, transparent 12px)`
                  }}
                />
                {/* Side shadow vignettes simulate curling paper */}
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#e0d0b0]/30 to-transparent pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#e0d0b0]/30 to-transparent pointer-events-none" />
              </div>

              {/* 2. Left Roller Spindle */}
              <div className="absolute top-[-10px] bottom-[-10px] left-[-12px] w-6 rounded-md bg-[#3e342a] shadow-xl border-x border-[#2c221a] flex flex-col justify-between items-center py-2 z-10">
                {/* Spindle gold end caps */}
                <div className="w-7 h-2.5 rounded-sm bg-gradient-to-r from-[#d4af37] to-[#aa841f] border border-[#d4af37]/30 -mt-1 shadow" />
                {/* Vintage ribbon wrap detail */}
                <div className="w-6 h-5 bg-[#d4af37]/15 border-y border-stone-900" />
                <div className="w-7 h-2.5 rounded-sm bg-gradient-to-r from-[#d4af37] to-[#aa841f] border border-[#d4af37]/30 -mb-1 shadow" />
              </div>

              {/* 3. Right Roller Spindle */}
              <div className="absolute top-[-10px] bottom-[-10px] right-[-12px] w-6 rounded-md bg-[#3e342a] shadow-xl border-x border-[#2c221a] flex flex-col justify-between items-center py-2 z-10">
                {/* Spindle gold end caps */}
                <div className="w-7 h-2.5 rounded-sm bg-gradient-to-r from-[#aa841f] to-[#d4af37] border border-[#d4af37]/30 -mt-1 shadow" />
                {/* Vintage ribbon wrap detail */}
                <div className="w-6 h-5 bg-[#d4af37]/15 border-y border-stone-900" />
                <div className="w-7 h-2.5 rounded-sm bg-gradient-to-r from-[#aa841f] to-[#d4af37] border border-[#d4af37]/30 -mb-1 shadow" />
              </div>

              {/* 4. Scroll Content (Fixed width and fully expanded height) */}
              <div className="relative z-20 w-full text-center flex flex-col items-center justify-center p-6">
                {/* Vintage Crest Motif in Gold */}
                <div className="flex items-center justify-center mb-4">
                  <div className="w-8 h-[1px] bg-[#8b6b4e]/20" />
                  <div className="text-[#8b6b4e] mx-3">
                    <Compass className="w-6 h-6 opacity-80" />
                  </div>
                  <div className="w-8 h-[1px] bg-[#8b6b4e]/20" />
                </div>

                {/* The Arabic Quote Body adjusted to #2a2118 - NO max-height or scrollbar classes */}
                <blockquote 
                  className="text-[#2a2118] text-2xl md:text-3xl font-extrabold leading-relaxed tracking-wide px-6 text-center"
                  style={{ fontFamily: 'var(--font-sans)', direction: 'rtl' }}
                >
                  “{quote.text}”
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
