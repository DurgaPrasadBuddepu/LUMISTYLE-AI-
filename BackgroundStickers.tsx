import React from "react";

export default function BackgroundStickers() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* 1. Hair Shears / Scissors (Top Left - near Hero) */}
      <div 
        className="absolute top-[18%] left-[4%] md:left-[8%] animate-float-slow opacity-60 hover:opacity-100 transition-opacity duration-500 scale-75 md:scale-100"
        style={{ animationDelay: "0s", animationDuration: "12s" }}
      >
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-20 h-20 md:w-28 md:h-28 text-purple-500/10 drop-shadow-[0_0_15px_rgba(168,85,247,0.08)]">
          <circle cx="30" cy="35" r="9" />
          <circle cx="30" cy="65" r="9" />
          <circle cx="50" cy="50" r="3" fill="currentColor" className="text-purple-500/30" />
          <path d="M38,39 L50,50 L88,48" />
          <path d="M38,61 L50,50 L88,52" />
        </svg>
      </div>

      {/* 2. Professional Blow Dryer (Top Right - near end of Hero/start of Wizard) */}
      <div 
        className="absolute top-[28%] right-[3%] md:right-[6%] animate-float-slow opacity-60 hover:opacity-100 transition-opacity duration-500 scale-75 md:scale-100"
        style={{ animationDelay: "2.5s", animationDuration: "15s" }}
      >
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-22 h-22 md:w-28 md:h-28 text-pink-500/10 drop-shadow-[0_0_15px_rgba(236,72,153,0.08)]">
          <path d="M30,30 L65,30 C70,30 75,34 75,40 L75,45 C75,51 70,55 65,55 L45,55" />
          <path d="M75,36 L85,36 L85,49 L75,49" />
          <path d="M45,55 L45,78 C45,81 42,83 39,83 L35,83" />
          <path d="M30,30 C26,35 26,50 30,55 Z" fill="currentColor" className="opacity-5" />
          <path d="M37,83 C37,90 45,90 45,84" strokeDasharray="3,3" />
        </svg>
      </div>

      {/* 3. Modern Styling Comb (Mid Left - near Step 2 of Wizard) */}
      <div 
        className="absolute top-[48%] left-[2%] md:left-[5%] animate-float-slow opacity-60 hover:opacity-100 transition-opacity duration-500 scale-75 md:scale-100"
        style={{ animationDelay: "1s", animationDuration: "14s" }}
      >
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-20 h-20 md:w-26 md:h-26 -rotate-12 text-purple-400/10 drop-shadow-[0_0_15px_rgba(168,85,247,0.08)]">
          <rect x="20" y="40" width="60" height="8" rx="2" fill="currentColor" className="opacity-5" />
          <line x1="25" y1="48" x2="25" y2="68" />
          <line x1="30" y1="48" x2="30" y2="68" />
          <line x1="35" y1="48" x2="35" y2="68" />
          <line x1="40" y1="48" x2="40" y2="68" />
          <line x1="45" y1="48" x2="45" y2="68" />
          <line x1="50" y1="48" x2="50" y2="68" />
          <line x1="55" y1="48" x2="55" y2="68" />
          <line x1="60" y1="48" x2="60" y2="68" />
          <line x1="65" y1="48" x2="65" y2="68" />
          <line x1="70" y1="48" x2="70" y2="68" />
          <line x1="75" y1="48" x2="75" y2="68" />
        </svg>
      </div>

      {/* 4. Straight Razor (Mid Right - near Step 4 of Wizard) */}
      <div 
        className="absolute top-[62%] right-[4%] md:right-[7%] animate-float-slow opacity-60 hover:opacity-100 transition-opacity duration-500 scale-75 md:scale-100"
        style={{ animationDelay: "3.5s", animationDuration: "16s" }}
      >
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-20 h-20 md:w-26 md:h-26 rotate-45 text-pink-400/10 drop-shadow-[0_0_15px_rgba(236,72,153,0.08)]">
          <circle cx="30" cy="70" r="2" fill="currentColor" className="text-pink-400/30" />
          <path d="M30,70 L75,35 C77,33.5 79,35 78,37 L40,82 C39,83 37,83 35,82 L30,77" />
          <path d="M30,70 L20,30 C19.5,28 21,26 23,26 L65,40 L45,60" />
          <line x1="24" y1="31" x2="56" y2="42" strokeDasharray="4,2" />
        </svg>
      </div>

      {/* 5. Luxury Spray Bottle (Lower Left - near Ecosystem Tools) */}
      <div 
        className="absolute top-[78%] left-[3%] md:left-[6%] animate-float-slow opacity-60 hover:opacity-100 transition-opacity duration-500 scale-75 md:scale-100"
        style={{ animationDelay: "0.5s", animationDuration: "18s" }}
      >
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-22 h-22 md:w-28 md:h-28 text-purple-500/10 drop-shadow-[0_0_15px_rgba(168,85,247,0.08)]">
          <rect x="35" y="45" width="30" height="38" rx="5" />
          <path d="M35,45 C35,40 45,38 45,35 L55,35 C55,38 65,40 65,45" />
          <rect x="46" y="27" width="8" height="8" rx="1" />
          <path d="M44,29 L46,29" />
          <circle cx="34" cy="24" r="1.5" className="fill-purple-400/10" />
          <circle cx="27" cy="21" r="2" className="fill-purple-400/15" />
          <circle cx="19" cy="19" r="2.5" className="fill-purple-400/5" />
          <path d="M36,65 Q50,62 64,65" strokeDasharray="3,3" />
        </svg>
      </div>

      {/* 6. Classic Barber Chair / Throne (Lower Right - near Portfolio) */}
      <div 
        className="absolute top-[88%] right-[2%] md:right-[5%] animate-float-slow opacity-50 hover:opacity-100 transition-opacity duration-500 scale-75 md:scale-100"
        style={{ animationDelay: "4.5s", animationDuration: "20s" }}
      >
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-22 h-22 md:w-28 md:h-28 text-violet-400/10 drop-shadow-[0_0_15px_rgba(139,92,246,0.08)]">
          <path d="M35,25 L65,25 C68,25 70,27 70,30 L70,55 L30,55 L30,30 C30,27 32,25 35,25 Z" />
          <rect x="42" y="15" width="16" height="8" rx="2" />
          <line x1="46" y1="23" x2="46" y2="25" />
          <line x1="54" y1="23" x2="54" y2="25" />
          <rect x="25" y="55" width="50" height="10" rx="3" fill="currentColor" className="opacity-5" />
          <path d="M25,55 L25,43 C25,41 27,40 29,40 L30,40" />
          <path d="M75,55 L75,43 C75,41 73,40 71,40 L70,40" />
          <line x1="50" y1="65" x2="50" y2="80" strokeWidth="3" />
          <path d="M35,80 L65,80" strokeWidth="4" strokeLinecap="round" />
          <path d="M28,68 L38,72" />
          <circle cx="27" cy="67" r="2" fill="currentColor" className="text-violet-400/30" />
        </svg>
      </div>
    </div>
  );
}
