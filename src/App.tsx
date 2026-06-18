import React, { useState, useRef, useEffect } from "react";
import { Sparkles, HelpCircle, RefreshCw, Star, Info, Compass, Volume2, VolumeX, Music } from "lucide-react";
import { MOTIVATIONAL_QUOTES } from "./data/quotes";
import { Quote } from "./types";
import ParticleSystem from "./components/ParticleSystem";
import MagicalBottle from "./components/MagicalBottle";
import MagicScroll from "./components/MagicScroll";

export default function App() {
  const [unseenQuotes, setUnseenQuotes] = useState<Quote[]>([...MOTIVATIONAL_QUOTES]);
  const [seenQuotes, setSeenQuotes] = useState<Quote[]>([]);
  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);
  
  // Game state
  const [isDrawing, setIsDrawing] = useState(false);
  const [isScrollOpen, setIsScrollOpen] = useState(false);
  const [lastQuoteId, setLastQuoteId] = useState<number | null>(null);
  const [burstTrigger, setBurstTrigger] = useState(0);

  // Music state
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.4); // Default 40% volume
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Safely play background music
  const playAudio = async () => {
    if (!audioRef.current) return;
    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch (err) {
      console.log("Autoplay restricted. Music will start on first interaction. Error:", err);
    }
  };

  // Toggle play/pause
  const handleToggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      playAudio();
    }
  };

  // Adjust volume
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = parseFloat(e.target.value);
    setVolume(nextVolume);
  };

  // Sync volume state to audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Trigger autoplay on mount
  useEffect(() => {
    if (audioRef.current) {
      playAudio();
    }
  }, []);

  // Safe fallback: trigger playback on very first window interaction in sandboxed environments
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (audioRef.current) {
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch(err => {
            console.log("First interaction play failed:", err);
          });
      }
      // Remove listeners once triggers have been set (only once per application lifecycle)
      document.removeEventListener("click", handleFirstInteraction);
      document.removeEventListener("touchstart", handleFirstInteraction);
    };

    document.addEventListener("click", handleFirstInteraction);
    document.addEventListener("touchstart", handleFirstInteraction);

    return () => {
      document.removeEventListener("click", handleFirstInteraction);
      document.removeEventListener("touchstart", handleFirstInteraction);
    };
  }, []); // Empty dependency array ensures this listener is set up ONLY ONCE on mount

  // Stats
  const totalQuotesCount = MOTIVATIONAL_QUOTES.length;
  const notesLeft = unseenQuotes.length;

  const handleDrawQuote = () => {
    if (isDrawing || isScrollOpen) return;

    setIsDrawing(true);
    
    // Increment burst trigger to spray particles
    setBurstTrigger(prev => prev + 1);

    // Simulate bottle shaking and paper falling out
    setTimeout(() => {
      let selectedQuote: Quote;
      let nextUnseen = [...unseenQuotes];

      if (nextUnseen.length === 0) {
        // Refill bottle but avoid matching the last viewed quote
        const freshDeck = [...MOTIVATIONAL_QUOTES];
        const filtered = freshDeck.filter(q => q.id !== lastQuoteId);
        const randomChoice = filtered[Math.floor(Math.random() * filtered.length)];
        selectedQuote = randomChoice;
        
        // Retain other quotes
        const remaining = freshDeck.filter(q => q.id !== selectedQuote.id);
        setUnseenQuotes(remaining);
        setSeenQuotes([selectedQuote]);
      } else {
        // Pick one randomly
        // Ensure no immediate duplicate with lastQuoteId
        let candidateIndex = Math.floor(Math.random() * nextUnseen.length);
        let selectedCandidate = nextUnseen[candidateIndex];

        if (selectedCandidate.id === lastQuoteId && nextUnseen.length > 1) {
          // pick another index if we have multiple
          candidateIndex = (candidateIndex + 1) % nextUnseen.length;
          selectedCandidate = nextUnseen[candidateIndex];
        }

        selectedQuote = selectedCandidate;
        
        // update arrays
        nextUnseen.splice(candidateIndex, 1);
        setUnseenQuotes(nextUnseen);
        setSeenQuotes(prev => [...prev, selectedQuote]);
      }

      setCurrentQuote(selectedQuote);
      setLastQuoteId(selectedQuote.id);
      setIsDrawing(false);
      setIsScrollOpen(true);
    }, 1100); // Shaking animation duration
  };

  const handleResetExperience = () => {
    setIsScrollOpen(false);
    // Keep currentQuote set so exit transition is clean, reset overlay immediately
  };

  const handleRefillBottle = () => {
    setUnseenQuotes([...MOTIVATIONAL_QUOTES]);
    setSeenQuotes([]);
    setLastQuoteId(null);
    setCurrentQuote(null);
    setIsScrollOpen(false);
    // Extra magical particle burst on refill
    setBurstTrigger(prev => prev + 1);
  };

  return (
    <div 
      id="main-applet-stage"
      className="relative min-h-screen w-full flex flex-col items-center justify-between py-6 px-4 bg-[#080808] text-white overflow-hidden select-none font-sans"
    >
      {/* Background Music and Controls */}
      <audio
        ref={audioRef}
        src={`${(import.meta as any).env.BASE_URL.replace(/\/$/, "")}/bg_music.mp3`}
        loop
        preload="auto"
        autoPlay
        onPlay={() => {
          setIsPlaying(true);
        }}
        onPause={() => {
          setIsPlaying(false);
        }}
      />

      {/* Floating Music Controls Panel */}
      <div 
        id="ambient-music-panel"
        className="absolute top-4 right-4 z-40 flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-black/70 backdrop-blur-md border border-[#d4af37]/25 shadow-[0_4px_20px_rgba(212,175,55,0.12)] select-none text-xs"
      >
        {/* Toggle play/pause button with icon and Arabic text status */}
        <button
          id="music-toggle-btn"
          onClick={handleToggleMusic}
          className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors text-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/50 active:scale-95 cursor-pointer text-xs font-bold"
          title={isPlaying ? "إيقاف الموسيقى" : "تشغيل الموسيقى"}
        >
          {isPlaying ? (
            <>
              <Volume2 className="w-4 h-4 text-[#d4af37]" />
              <span className="text-[10px] md:text-xs">الموسيقى تعمل</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 opacity-70 text-[#d4af37]" />
              <span className="text-[10px] md:text-xs opacity-70">الموسيقى متوقفة</span>
            </>
          )}
        </button>

        {/* Separator line */}
        <div className="w-[1px] h-4 bg-white/15" />

        {/* Dynamic music volume slider */}
        <div className="flex items-center gap-2">
          <input
            id="music-volume-range"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={handleVolumeChange}
            className="w-14 sm:w-20 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#d4af37] focus:outline-none"
            style={{ direction: 'ltr' }}
            title={`مستوى الصوت: ${Math.round(volume * 100)}%`}
          />
        </div>
      </div>

      {/* Stars Background Overlay - Frosted Glass Theme */}
      <div className="stars absolute inset-0 pointer-events-none z-0" />

      {/* 1. Magical interactive particle system */}
      <ParticleSystem burstTrigger={burstTrigger} />

      {/* 2. Warm Cinematic Spotlights (glowing golden lamps & dust fields matching exact design theme) */}
      <div className="bg-glow absolute top-[-100px] left-1/2 -translate-x-1/2 -translate-y-1/2 scale-125 z-0" />
      <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-[#d4af37]/10 blur-[90px] pointer-events-none -z-20" />
      <div className="absolute bottom-[-150px] right-1/4 w-[450px] h-[300px] rounded-full bg-[#d4af37]/5 blur-[120px] pointer-events-none -z-20" />

      {/* HEADER SECTION ( title & instructions ) */}
      <header 
        id="applet-title-header"
        className="w-full max-w-md text-center flex flex-col items-center mt-3 z-20"
      >
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/20 text-[#d4af37] font-bold text-xs uppercase tracking-widest mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          مستودع الإلهام اليومي
        </div>

        <h1 
          id="applet-title"
          className="text-4xl md:text-5xl font-extrabold tracking-tight title-gradient-gold mb-1 filter drop-shadow-[0_2px_10px_rgba(212,175,55,0.15)]"
        >
          زجاجة الأمل
        </h1>
        
        <p className="text-white/60 text-xs md:text-sm font-light tracking-wide mt-2">
          استقطع دقيقة من يومك المزدحم، لتستلهم فكرة تنير طريقك
        </p>
      </header>

      {/* BOTTLE DISPLAY SECTION */}
      <main 
        id="applet-interactive-workspace"
        className="flex-1 flex flex-col justify-center items-center w-full max-w-lg my-4 z-20"
      >
        {/* Dynamic game instructions box with glowing aura */}
        <div 
          id="game-instruction-banner"
          className="text-center mb-8 px-6 py-4 rounded-2xl frosted-glass-element max-w-[280px] md:max-w-[320px] transition-all"
        >
          <p className="text-[#d4af37] text-sm md:text-base font-bold leading-relaxed">
            انقر على الزجاجة لتهتز وتسقط رسالتك السرية ✨
          </p>
        </div>

        {/* The Magical interactive bottle */}
        <MagicalBottle 
          onDraw={handleDrawQuote} 
          isDrawing={isDrawing} 
          notesLeft={notesLeft} 
        />

        {/* Notes Left indicator counter widget */}
        <div className="mt-8 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-white/60 text-xs font-semibold">
            <span>الرسائل المتبقية بالداخل:</span>
            <span className="text-[#d4af37] font-extrabold text-sm font-mono px-2 py-0.5 rounded bg-[#d4af37]/10 border border-[#d4af37]/20">
              {notesLeft} / {totalQuotesCount}
            </span>
          </div>

          {/* Dots timeline grid */}
          <div className="flex gap-1 justify-center max-w-[200px] flex-wrap mt-1">
            {Array.from({ length: totalQuotesCount }).map((_, idx) => {
              const active = idx < notesLeft;
              return (
                <div 
                  key={idx} 
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                    active 
                      ? "bg-[#d4af37]/60 shadow-[0_0_6px_rgba(212,175,55,0.4)]" 
                      : "bg-white/10 opacity-30 scale-75"
                  }`} 
                />
              );
            })}
          </div>

          {/* Refill option when empty or at any time */}
          {notesLeft === 0 && (
            <button
              onClick={handleRefillBottle}
              className="mt-3 text-xs text-[#d4af37] font-bold flex items-center gap-1.5 hover:text-[#fbf7ee] transition-colors cursor-pointer px-3 py-1 rounded-full bg-[#d4af37]/10 hover:bg-[#d4af37]/25"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              إعادة ملء الزجاجة مجدداً
            </button>
          )}
        </div>
      </main>

      {/* POPUP SCROLL DETAILS MODAL */}
      <MagicScroll 
        quote={currentQuote} 
        isOpen={isScrollOpen} 
        onReset={handleResetExperience} 
      />

      {/* FOOTER BAR WITH CREDENTIALS */}
      <footer 
        id="applet-identity-footer"
        className="w-full max-w-md text-center py-2 z-20 text-stone-600 text-[11px] font-medium flex justify-center items-center gap-2.5"
      >
        <span>زجاجة المقولات الفاخرة © ٢٠٢٦</span>
        <span className="text-stone-700">|</span>
        <button 
          onClick={handleRefillBottle}
          className="text-stone-500 hover:text-amber-400/70 transition-colors cursor-pointer text-[10px]"
          title="افتح الزجاجة من جديد"
        >
          أعد التشغيل
        </button>
      </footer>
    </div>
  );
}
