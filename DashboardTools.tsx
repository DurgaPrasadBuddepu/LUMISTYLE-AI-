import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Compass, Search, Clock, AlertTriangle, Users, Calculator, ArrowRight,
  ShieldCheck, MapPin, Zap, Star, PhoneCall
} from "lucide-react";
import { Salon } from "../types";

interface DashboardToolsProps {
  salons: Salon[];
  onBookDirect: (salon: Salon, service: string) => void;
}

export default function DashboardTools({ salons, onBookDirect }: DashboardToolsProps) {
  // --- PRICE ESTIMATOR ---
  const [estLength, setEstLength] = useState<string>("Short");
  const [estService, setEstService] = useState<string>("Hair Color");
  const [estCondition, setEstCondition] = useState<string>("Normal");
  const [isEstimating, setIsEstimating] = useState<boolean>(false);
  const [estimateResult, setEstimateResult] = useState<{
    estimatedRange: string;
    breakdown: { baseCost: number; protectionAddon: number; taxGST: number };
  } | null>(null);

  // --- EMERGENCY PANIC BUTTON ---
  const [panicLoading, setPanicLoading] = useState<boolean>(false);
  const [panicResults, setPanicResults] = useState<{
    id: string;
    name: string;
    distance: string;
    currentWaitTime: number;
    travelTime: string;
    availableSlot: string;
    panicRate: string;
  }[] | null>(null);

  // --- PORTFOLIO SEARCH ---
  const [portfolioQuery, setPortfolioQuery] = useState<string>("");
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const runPriceEstimator = async () => {
    setIsEstimating(true);
    setEstimateResult(null);
    try {
      const response = await fetch("/api/estimate-price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ length: estLength, service: estService, condition: estCondition })
      });
      const data = await response.json();
      setEstimateResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsEstimating(false);
    }
  };

  const triggerPanicButton = async () => {
    setPanicLoading(true);
    setPanicResults(null);
    try {
      const response = await fetch("/api/emergency-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const data = await response.json();
      setPanicResults(data.results);
    } catch (err) {
      console.error(err);
    } finally {
      setPanicLoading(false);
    }
  };

  // Collect all unique portfolios across salons
  const allPortfolioItems = salons.flatMap((salon) =>
    salon.portfolio.map((port) => ({
      ...port,
      salonName: salon.name,
      salonObj: salon
    }))
  );

  // Filter items
  const filteredPortfolio = allPortfolioItems.filter((item) => {
    const matchesTag = selectedTag === "All" || item.tag.toLowerCase().includes(selectedTag.toLowerCase());
    const matchesQuery = item.styleName.toLowerCase().includes(portfolioQuery.toLowerCase()) ||
                         item.tag.toLowerCase().includes(portfolioQuery.toLowerCase());
    return matchesTag && matchesQuery;
  });

  const portfolioTags = ["All", "Wolf Cut", "Balayage", "Bridal Makeup", "Fade Cut", "Facial", "Hair Spa"];

  return (
    <section id="smart-tools-section" className="py-24 px-4 bg-black/60 relative scroll-mt-20">
      {/* Decorative gradient overlay */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto space-y-16">
        <div className="text-center">
          <span className="text-[11px] font-mono tracking-widest text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
            MARKETPLACE UTILITIES
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-bold text-white tracking-tight mt-4">
            Smart Ecosystem Dashboards
          </h2>
          <p className="text-gray-400 max-w-md mx-auto text-sm mt-2 font-sans">
            Luxury platform widgets to track waiting times, prevent billing surprises, browse actual portfolios, or request fast emergency slots.
          </p>
        </div>

        {/* BENTO GRID OF WIDGETS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Widget 1: Transparent Price Estimator */}
          <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-purple-400">
                <Calculator className="w-5 h-5" />
                <h3 className="text-lg font-bold font-display text-white">Transparent Price Estimator</h3>
              </div>
              <p className="text-xs text-gray-400 font-sans">
                Select parameters to get real-time price ranges instantly.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Hair / Grooming Length:</span>
                <div className="grid grid-cols-3 gap-2">
                  {["Short", "Medium", "Long"].map((l) => (
                    <button
                      key={l}
                      onClick={() => setEstLength(l)}
                      className={`py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                        estLength === l
                          ? "bg-purple-600/20 border-purple-500 text-purple-300"
                          : "bg-white/2 border-white/5 text-gray-400 hover:text-white"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Select Service Type:</span>
                <select
                  value={estService}
                  onChange={(e) => setEstService(e.target.value)}
                  className="w-full py-2 px-3 rounded-lg bg-neutral-900 border border-white/5 text-xs text-gray-300 focus:outline-none focus:border-purple-500 font-sans"
                >
                  <option value="Hair Color">Signature Hair Color (₹2500)</option>
                  <option value="Smoothening / Keratin">Keratin Straightening (₹4000)</option>
                  <option value="Dandruff Treatment">Scalp Dandruff Cure (₹1500)</option>
                  <option value="Beard Grooming / Spa">Beard Sculpt & Spa (₹800)</option>
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Current Strands Condition:</span>
                <div className="grid grid-cols-3 gap-2">
                  {["Normal", "Damaged", "Treated"].map((cond) => (
                    <button
                      key={cond}
                      onClick={() => setEstCondition(cond)}
                      className={`py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                        estCondition === cond
                          ? "bg-purple-600/20 border-purple-500 text-purple-300"
                          : "bg-white/2 border-white/5 text-gray-400 hover:text-white"
                      }`}
                    >
                      {cond}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Price Output */}
            <div className="p-4 rounded-2xl bg-black/50 border border-white/5 space-y-3 min-h-[120px] flex flex-col justify-center">
              {isEstimating ? (
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-5 h-5 border-t-2 border-purple-500 rounded-full animate-spin" />
                  <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Pricing database...</span>
                </div>
              ) : estimateResult ? (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">ESTIMATED PRICE RANGE</span>
                    <span className="text-sm font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      {estimateResult.estimatedRange}
                    </span>
                  </div>
                  <div className="border-t border-white/5 pt-2 space-y-1 text-[10px] font-mono text-gray-500">
                    <div className="flex justify-between">
                      <span>Base Service:</span>
                      <span className="text-gray-300">₹{estimateResult.breakdown.baseCost}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Condition Shield Addon:</span>
                      <span className="text-gray-300">₹{estimateResult.breakdown.protectionAddon}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Estimated GST (18%):</span>
                      <span className="text-gray-300">₹{estimateResult.breakdown.taxGST}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 text-xs font-mono">
                  Press button to calculate estimate range
                </div>
              )}
            </div>

            <button
              onClick={runPriceEstimator}
              disabled={isEstimating}
              className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-mono text-xs uppercase tracking-widest text-white transition-all cursor-pointer disabled:opacity-50"
            >
              Get Price Estimate
            </button>
          </div>

          {/* Widget 2: Wait-Time Predictor */}
          <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-blue-400">
                <Clock className="w-5 h-5" />
                <h3 className="text-lg font-bold font-display text-white">Live Salon Wait-Times</h3>
              </div>
              <p className="text-xs text-gray-400 font-sans">
                Real-time queues and predicted optimal slots to avoid waiting rooms.
              </p>
            </div>

            <div className="space-y-4">
              {salons.map((salon) => (
                <div key={salon.id} className="p-3.5 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-bold text-white font-sans">{salon.name}</h4>
                    <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">
                      Best slot: <span className="text-emerald-400 font-medium">{salon.bestTimeToVisit}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`px-2 py-1 rounded text-[10px] font-mono uppercase font-bold tracking-wider ${
                      salon.currentWaitTime <= 5 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                      salon.currentWaitTime <= 15 ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}>
                      {salon.currentWaitTime} Min wait
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-center text-[10px] font-mono text-blue-300 tracking-wider">
              PRO-TIP: SALONS ARE CURRENTLY LESS CROWDED THAN USUAL
            </div>
          </div>

          {/* Widget 3: Emergency Beauty Booking ("Panic Button") */}
          <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6 flex flex-col justify-between relative overflow-hidden border border-red-500/10">
            {/* Soft pulsing glow behind */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-red-500/5 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />

            <div className="space-y-2 relative z-10">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle className="w-5 h-5 animate-bounce" />
                <h3 className="text-lg font-bold font-display text-white">Emergency Booking</h3>
              </div>
              <p className="text-xs text-gray-400 font-sans">
                Need a look in the next 1 hour? Let AI query open slots instantly.
              </p>
            </div>

            <div className="flex flex-col items-center justify-center py-6 relative z-10">
              <button
                onClick={triggerPanicButton}
                disabled={panicLoading}
                className="w-28 h-28 rounded-full bg-gradient-to-tr from-red-600 via-rose-600 to-orange-500 hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center text-center shadow-xl shadow-red-600/30 border border-red-400/40 relative group cursor-pointer disabled:opacity-50"
              >
                {/* Pulsing ring */}
                <div className="absolute inset-0 rounded-full border border-red-500/50 animate-ping group-hover:hidden" />
                <Zap className="w-6 h-6 text-white animate-pulse" />
                <span className="text-[10px] text-white font-mono tracking-widest font-bold uppercase mt-1">PANIC</span>
                <span className="text-[8px] text-red-200 font-sans tracking-wide">CLICK ME</span>
              </button>
            </div>

            <div className="space-y-3 min-h-[140px] flex flex-col justify-center relative z-10">
              {panicLoading ? (
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-5 h-5 border-t-2 border-red-500 rounded-full animate-spin" />
                  <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Pinging local network...</span>
                </div>
              ) : panicResults ? (
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-red-400 uppercase tracking-widest block font-bold">
                    🔥 3 INSTANT SLOTS FOUND:
                  </span>
                  <div className="space-y-2 max-h-[160px] overflow-y-auto no-scrollbar">
                    {panicResults.map((p) => (
                      <div key={p.id} className="p-2.5 bg-red-950/20 border border-red-500/20 rounded-xl flex justify-between items-center text-xs">
                        <div className="space-y-0.5">
                          <h4 className="font-bold text-white">{p.name}</h4>
                          <span className="text-[9px] text-gray-400 font-mono uppercase tracking-wider">
                            {p.distance} away • {p.travelTime} transit
                          </span>
                        </div>
                        <button
                          onClick={() => onBookDirect(salons.find(s => s.id === p.id)!, "Immediate Emergency Slot")}
                          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-[10px] font-mono tracking-wider uppercase text-white cursor-pointer"
                        >
                          Book Slot
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500 text-xs font-sans italic leading-relaxed">
                  "Click the Panic Button above to query instant cancellations, available hairdressers, and travel paths."
                </p>
              )}
            </div>
          </div>
        </div>

        {/* VERIFIED PORTFOLIO SEARCH SHOWCASE */}
        <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-pink-400">
                <Compass className="w-5 h-5" />
                <h3 className="text-xl font-bold font-display text-white">Verified Portfolio Style Showcase</h3>
              </div>
              <p className="text-xs text-gray-400 font-sans">
                Browse actual customer hairstyles tagged directly from salons. Click a cut to book the look.
              </p>
            </div>

            {/* Dynamic Search bar */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={portfolioQuery}
                onChange={(e) => setPortfolioQuery(e.target.value)}
                placeholder="Search 'Wolf Cut', 'Fade'..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-neutral-900 border border-white/5 text-xs text-gray-300 focus:outline-none focus:border-purple-500 font-sans"
              />
            </div>
          </div>

          {/* Quick Tag Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {portfolioTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono tracking-wider uppercase whitespace-nowrap border cursor-pointer transition-all ${
                  selectedTag === tag
                    ? "bg-pink-600/20 border-pink-500 text-pink-300 shadow-md"
                    : "glass-panel-light border-white/5 text-gray-400 hover:text-white"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <AnimatePresence mode="wait">
              {filteredPortfolio.length > 0 ? (
                filteredPortfolio.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-3 bg-neutral-900/40 border border-white/5 rounded-2xl group flex flex-col justify-between hover:border-white/10 transition-all"
                  >
                    <div className="space-y-3">
                      {/* Image frame */}
                      <div className="relative aspect-square rounded-xl overflow-hidden bg-neutral-950 border border-white/5">
                        <img src={item.image} alt={item.styleName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/80 text-[9px] font-mono tracking-widest uppercase border border-white/10 text-white">
                          {item.tag}
                        </span>
                      </div>

                      {/* Info text */}
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-gray-500 font-mono uppercase tracking-wider">Client: {item.clientName}</span>
                          <span className="text-amber-400 font-mono font-bold flex items-center gap-0.5">
                            ★ {item.rating.toFixed(1)}
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-white font-sans leading-tight">
                          {item.styleName}
                        </h4>
                        <p className="text-[10px] text-gray-400 font-sans">
                          At <span className="text-purple-400 font-medium">{item.salonName}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onBookDirect(item.salonObj, item.styleName)}
                      className="w-full mt-4 py-2 rounded-xl bg-white/5 group-hover:bg-purple-600 group-hover:text-white text-[10px] font-mono tracking-widest uppercase text-gray-400 transition-all cursor-pointer"
                    >
                      Book This Look
                    </button>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-12 text-center text-gray-500 font-mono text-xs">
                  No verified portfolio matching your queries.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
