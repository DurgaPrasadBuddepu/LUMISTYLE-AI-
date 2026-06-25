import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Scissors, Zap, ShoppingBag, Eye, Compass, Calendar, Sparkles, Sliders } from "lucide-react";

interface HeroSectionProps {
  onStartAnalysis: () => void;
  onOpenQuickTool: (tool: string) => void;
}

export default function HeroSection({ onStartAnalysis, onOpenQuickTool }: HeroSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Monitor mouse for parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) / 35,
        y: (e.clientY - window.innerHeight / 2) / 35,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // HTML5 Interactive Canvas for 3D Glowing Orb & Particle Field
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    // Particle pool
    const particles: { x: number; y: number; vx: number; vy: number; radius: number; color: string; alpha: number }[] = [];
    const colors = ["rgba(168, 85, 247, 0.5)", "rgba(244, 63, 94, 0.5)", "rgba(59, 130, 246, 0.5)"];

    for (let i = 0; i < 45; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.6 + 0.2,
      });
    }

    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw subtle light wells in background
      const radGrad1 = ctx.createRadialGradient(
        width / 2 + mousePosition.x * 2,
        height / 2 + mousePosition.y * 2,
        10,
        width / 2,
        height / 2,
        350
      );
      radGrad1.addColorStop(0, "rgba(88, 28, 135, 0.15)"); // purple
      radGrad1.addColorStop(0.5, "rgba(219, 39, 119, 0.05)"); // pink
      radGrad1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = radGrad1;
      ctx.fillRect(0, 0, width, height);

      // 2. Render particle field
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // 3. Render 3D glass glowing orb
      const orbX = width / 2 + mousePosition.x * 1.5;
      const orbY = height / 2 - 30 + mousePosition.y * 1.5;
      const orbRadius = Math.min(width, height) * 0.16 + 10;

      angle += 0.003;

      // Draw outer soft glow ring
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbRadius + 30, 0, Math.PI * 2);
      const outerGlow = ctx.createRadialGradient(orbX, orbY, orbRadius - 10, orbX, orbY, orbRadius + 45);
      outerGlow.addColorStop(0, "rgba(168, 85, 247, 0.25)");
      outerGlow.addColorStop(0.5, "rgba(244, 63, 94, 0.1)");
      outerGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = outerGlow;
      ctx.fill();

      // Draw Glass orb body
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbRadius, 0, Math.PI * 2);
      const orbGrad = ctx.createRadialGradient(
        orbX - orbRadius * 0.3,
        orbY - orbRadius * 0.3,
        orbRadius * 0.1,
        orbX,
        orbY,
        orbRadius
      );
      orbGrad.addColorStop(0, "rgba(255, 255, 255, 0.15)");
      orbGrad.addColorStop(0.4, "rgba(168, 85, 247, 0.05)");
      orbGrad.addColorStop(0.8, "rgba(59, 130, 246, 0.15)");
      orbGrad.addColorStop(1, "rgba(10, 10, 10, 0.95)");
      ctx.fillStyle = orbGrad;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.stroke();

      // Draw dynamic rotating 3D internal arcs
      ctx.lineWidth = 2.0;
      for (let i = 0; i < 3; i++) {
        const curAngle = angle + (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.ellipse(
          orbX,
          orbY,
          orbRadius * 0.85,
          orbRadius * (0.2 + 0.15 * Math.sin(curAngle)),
          curAngle,
          0,
          Math.PI * 2
        );
        const strokeGrad = ctx.createLinearGradient(
          orbX - orbRadius,
          orbY - orbRadius,
          orbX + orbRadius,
          orbY + orbRadius
        );
        strokeGrad.addColorStop(0, "rgba(168, 85, 247, 0.6)");
        strokeGrad.addColorStop(0.5, "rgba(244, 63, 94, 0.1)");
        strokeGrad.addColorStop(1, "rgba(59, 130, 246, 0.6)");
        ctx.strokeStyle = strokeGrad;
        ctx.stroke();
      }

      // Draw dynamic highlight glint
      ctx.beginPath();
      ctx.arc(orbX - orbRadius * 0.35, orbY - orbRadius * 0.35, orbRadius * 0.15, 0, Math.PI * 2);
      const glintGrad = ctx.createRadialGradient(
        orbX - orbRadius * 0.35,
        orbY - orbRadius * 0.35,
        0,
        orbX - orbRadius * 0.35,
        orbY - orbRadius * 0.35,
        orbRadius * 0.15
      );
      glintGrad.addColorStop(0, "rgba(255, 255, 255, 0.45)");
      glintGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = glintGrad;
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [mousePosition]);

  // Floating 3D Salon items details
  const floatingObjects = [
    { id: "scissors", name: "Scissors", icon: <Scissors className="w-5 h-5 text-purple-400" />, x: -30, y: -25, delay: 0 },
    { id: "trimmer", name: "Trimmer", icon: <Zap className="w-5 h-5 text-rose-400" />, x: 30, y: -22, delay: 1.5 },
    { id: "comb", name: "Styling Comb", icon: <Sliders className="w-5 h-5 text-blue-400" />, x: -28, y: 15, delay: 0.8 },
    { id: "shampoo", name: "Shampoo Bottle", icon: <ShoppingBag className="w-5 h-5 text-pink-400" />, x: 26, y: 18, delay: 2.2 },
    { id: "dryer", name: "Hair Dryer", icon: <Sparkles className="w-5 h-5 text-purple-300" />, x: -12, y: -30, delay: 1.2 },
    { id: "brush", name: "Styling Brush", icon: <Compass className="w-5 h-5 text-cyan-300" />, x: 14, y: 32, delay: 2.8 }
  ];

  return (
    <div id="hero-section" className="relative min-h-[92vh] flex flex-col justify-center items-center px-4 overflow-hidden select-none">
      {/* Background Interactive Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0" />

      {/* Floating 3D-feeling Salon Objects */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-hidden">
        {floatingObjects.map((obj) => (
          <motion.div
            key={obj.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
              opacity: 1,
              scale: 1,
              x: `${50 + obj.x}%`,
              y: `${50 + obj.y}%`,
            }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute left-0 top-0 transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
            style={{
              // Apply simple mouse parallax to each item
              marginLeft: mousePosition.x * (obj.x > 0 ? 0.6 : -0.6),
              marginTop: mousePosition.y * (obj.y > 0 ? 0.6 : -0.6),
            }}
          >
            <motion.div
              animate={{
                y: [0, -12, 0],
                rotate: [0, 6, -6, 0],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
                delay: obj.delay,
              }}
              className="group relative flex items-center justify-center w-12 h-12 rounded-full glass-panel-light cursor-grab active:cursor-grabbing hover:border-white/20 transition-all shadow-lg glow-purple"
              whileHover={{ scale: 1.15, rotate: 15 }}
            >
              {obj.icon}
              {/* Tooltip */}
              <span className="absolute -bottom-8 scale-0 group-hover:scale-100 transition-all duration-200 bg-black/90 text-[10px] text-gray-300 font-mono tracking-widest px-2 py-0.5 rounded border border-white/10 whitespace-nowrap">
                {obj.name}
              </span>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Hero Content */}
      <div className="relative z-20 text-center max-w-4xl mx-auto flex flex-col items-center mt-[-40px]">
        {/* Futuristic Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel-light border border-purple-500/30 mb-8 hover:border-purple-500/60 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
          <span className="text-[11px] font-mono tracking-widest text-purple-300 uppercase">
            NEXT-GEN UNISEX AI ASSISTANT
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="text-6xl md:text-8xl font-display font-bold tracking-tighter text-white drop-shadow-xl select-text leading-none mb-6"
        >
          LumiStyle <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">AI</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6 }}
          className="text-lg md:text-xl text-gray-400 font-sans tracking-wide max-w-xl mx-auto mb-12 leading-relaxed"
        >
          Your Personal AI Grooming & Beauty Consultant. Precision diagnostics, custom aesthetic styling, and matching salons crafted exclusively for your unique hair, beard, and skin goals.
        </motion.p>

        {/* Primary Call to Action Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row items-center gap-4 justify-center"
        >
          <button
            onClick={onStartAnalysis}
            className="group relative px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 font-display font-medium text-white tracking-wider hover:shadow-2xl hover:shadow-purple-500/20 active:scale-98 transition-all overflow-hidden cursor-pointer"
          >
            {/* Gloss shine effect */}
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
            <span className="flex items-center gap-2 text-sm uppercase">
              Analyze My Style <Sparkles className="w-4 h-4 text-purple-200 animate-pulse" />
            </span>
          </button>

          <button
            onClick={() => {
              const el = document.getElementById("smart-tools-section");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-6 py-4 rounded-xl glass-panel text-xs text-gray-300 font-mono tracking-widest uppercase hover:text-white hover:border-white/20 hover:bg-white/5 transition-all cursor-pointer"
          >
            Explore Dashboard Tools
          </button>
        </motion.div>
      </div>

      {/* Floating Indicators */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-8 text-[11px] font-mono tracking-widest text-gray-500 pointer-events-none">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping" />
          <span>NEURAL HARNESS ACTIVE</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-pink-500" />
          <span>100% UNISEX COMPATIBLE</span>
        </div>
      </div>
    </div>
  );
}
