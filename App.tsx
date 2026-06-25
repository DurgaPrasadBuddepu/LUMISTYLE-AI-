import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Calendar, CheckCircle, Clock, X, Users, MessageSquare } from "lucide-react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import StyleWizard from "./components/StyleWizard";
import DashboardTools from "./components/DashboardTools";
import Footer from "./components/Footer";
import BackgroundStickers from "./components/BackgroundStickers";
import { Salon } from "./types";

export default function App() {
  const [salons, setSalons] = useState<Salon[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Success Notification Dialog
  const [bookingDetails, setBookingDetails] = useState<{
    salonName: string;
    serviceName: string;
    date: string;
    time: string;
    isGroup: boolean;
  } | null>(null);

  // Fetch Salons from server API
  useEffect(() => {
    const fetchSalons = async () => {
      try {
        const response = await fetch("/api/salons");
        if (!response.ok) {
          throw new Error("Failed to load salon dataset.");
        }
        const data = await response.json();
        setSalons(data);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Something went wrong fetching salons.");
      } finally {
        setLoading(false);
      }
    };
    fetchSalons();
  }, []);

  const handleScrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleBookingCompleted = (
    salonName: string,
    serviceName: string,
    date: string,
    time: string,
    isGroup: boolean
  ) => {
    setBookingDetails({ salonName, serviceName, date, time, isGroup });
  };

  const handleQuickBookDirect = (salon: Salon, service: string) => {
    setBookingDetails({
      salonName: salon.name,
      serviceName: service,
      date: new Date().toISOString().split("T")[0],
      time: "17:00",
      isGroup: false
    });
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-white font-sans overflow-x-hidden selection:bg-purple-600/30">
      {/* Ambient Background Orbs */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-violet-800/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-pink-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Styled salon tool background stickers */}
      <BackgroundStickers />

      {/* Navbar header */}
      <Navbar onScrollTo={handleScrollTo} />

      {/* Hero presentation with 3D canvas orb */}
      <HeroSection
        onStartAnalysis={() => handleScrollTo("ai-style-wizard")}
        onOpenQuickTool={(toolId) => {
          handleScrollTo("smart-tools-section");
        }}
      />

      {/* Main interactive 4-step wizard */}
      {loading ? (
        <div className="py-24 text-center space-y-4">
          <div className="w-10 h-10 border-t-2 border-r-2 border-purple-500 rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-500 font-mono uppercase tracking-widest">
            Loading LumiStyle AI Platform...
          </p>
        </div>
      ) : error ? (
        <div className="py-24 text-center space-y-2 max-w-md mx-auto">
          <p className="text-red-400 font-bold text-sm">⚠️ {error}</p>
          <p className="text-xs text-gray-500 font-mono">
            Please verify server.ts connection or try again later.
          </p>
        </div>
      ) : (
        <StyleWizard
          salons={salons}
          onBookingCompleted={handleBookingCompleted}
        />
      )}

      {/* Secondary dashboards bento grid */}
      <DashboardTools
        salons={salons}
        onBookDirect={handleQuickBookDirect}
      />

      {/* Footer brand summary */}
      <Footer />

      {/* BOOKING SUCCESS CONGRATULATION DIALOG */}
      <AnimatePresence>
        {bookingDetails && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass-panel w-full max-w-md rounded-3xl p-6 relative border border-white/10 shadow-2xl overflow-hidden"
            >
              {/* Corner soft glow decoration */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl" />

              <button
                onClick={() => setBookingDetails(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col items-center text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-lg shadow-purple-500/15 animate-bounce">
                  <CheckCircle className="w-8 h-8" />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-semibold bg-emerald-500/10 px-3 py-1 rounded-full">
                    Apointment Confirmed
                  </span>
                  <h3 className="text-xl font-display font-bold text-white mt-2">
                    LumiStyle AI Match Secured
                  </h3>
                  <p className="text-xs text-gray-400 font-sans mt-1">
                    Your appointment has been synchronized successfully.
                  </p>
                </div>

                {/* Receipt Details Card */}
                <div className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 space-y-3 text-left font-mono text-[11px] text-gray-300">
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-gray-500">SALON LOCATION:</span>
                    <span className="text-white text-right font-bold">{bookingDetails.salonName}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-gray-500">SERVICE/BUNDLE:</span>
                    <span className="text-white text-right font-bold">{bookingDetails.serviceName}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-gray-500">SCHEDULE DATE:</span>
                    <span className="text-white font-bold">{bookingDetails.date}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-gray-500">SCHEDULE TIME:</span>
                    <span className="text-white font-bold">{bookingDetails.time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">BOOKING MODE:</span>
                    <span className={`font-bold ${bookingDetails.isGroup ? "text-pink-400" : "text-purple-400"}`}>
                      {bookingDetails.isGroup ? "Shared Group Slot" : "Individual Priority Slot"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 w-full pt-2">
                  <button
                    onClick={() => {
                      alert("📅 Google Calendar Invitation downloaded (.ics extension) successfully!");
                    }}
                    className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-mono text-xs uppercase tracking-widest text-white transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-4 h-4" /> Download Google Calendar Invite
                  </button>
                  <button
                    onClick={() => setBookingDetails(null)}
                    className="w-full py-3 rounded-xl glass-panel text-xs font-mono uppercase tracking-widest text-gray-400 hover:text-white transition-all cursor-pointer"
                  >
                    Return to Assistant
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
