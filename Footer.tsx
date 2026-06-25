import React from "react";
import { Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 py-16 bg-neutral-950/60 text-center px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-center gap-2">
          <div className="w-6 h-6 rounded bg-purple-600 flex items-center justify-center text-white text-xs font-bold font-display">
            L
          </div>
          <span className="font-display font-bold text-sm tracking-tight text-white">
            LumiStyle <span className="text-purple-400 font-light">AI</span>
          </span>
        </div>

        <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
          The future of beauty and grooming, designed with extreme precision. Inclusive 100% unisex matching algorithm built with Google Gemini 3.5 AI models.
        </p>

        <div className="flex justify-center gap-6 text-[10px] font-mono tracking-widest text-gray-500 uppercase">
          <span>Terms of Service</span>
          <span>•</span>
          <span>Privacy Policy</span>
          <span>•</span>
          <span>Contact Support</span>
        </div>

        <p className="text-[10px] text-gray-600 font-mono">
          &copy; {new Date().getFullYear()} LumiStyle AI Platform Inc. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
