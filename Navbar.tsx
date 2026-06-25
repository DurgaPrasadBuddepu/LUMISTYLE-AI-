import React from "react";
import { Sparkles, Compass, Sliders, Calendar } from "lucide-react";

interface NavbarProps {
  onScrollTo: (id: string) => void;
}

export default function Navbar({ onScrollTo }: NavbarProps) {
  return (
    <nav className="sticky top-0 w-full z-40 bg-black/60 backdrop-blur-xl border-b border-white/5 px-6 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Branding Logo */}
        <div
          onClick={() => onScrollTo("hero-section")}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white font-bold text-xl italic shadow-md shadow-purple-500/25 group-hover:scale-105 transition-all">
            L
          </div>
          <span className="text-xl font-bold tracking-tighter uppercase text-white">
            LumiStyle <span className="text-purple-400">AI</span>
          </span>
        </div>

        {/* Links */}
        <div className="hidden md:flex items-center gap-8 text-xs font-medium uppercase tracking-widest text-gray-400">
          <button
            onClick={() => onScrollTo("hero-section")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Home
          </button>
          <button
            onClick={() => onScrollTo("ai-style-wizard")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            AI Studio Wizard
          </button>
          <button
            onClick={() => onScrollTo("smart-tools-section")}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Ecosystem Tools
          </button>
        </div>

        {/* Interactive status badge */}
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono tracking-wider text-emerald-400 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            AI SECURE MATCHING
          </span>
          <button
            onClick={() => onScrollTo("ai-style-wizard")}
            className="px-5 py-2 bg-white text-black text-xs font-bold rounded-full uppercase tracking-tighter hover:bg-purple-400 hover:text-white transition-colors cursor-pointer"
          >
            Analyze My Style
          </button>
        </div>
      </div>
    </nav>
  );
}
