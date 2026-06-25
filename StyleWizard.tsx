import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles, Camera, Upload, RotateCcw, Briefcase, Heart, Gift, GlassWater,
  Sliders, ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck, HeartPulse, HelpCircle, Calendar, Users
} from "lucide-react";
import { HairAnalysisResult, OccasionPlan, BudgetRecommendation, Salon } from "../types";

interface StyleWizardProps {
  salons: Salon[];
  onBookingCompleted: (salonName: string, serviceName: string, date: string, time: string, isGroup: boolean) => void;
}

export default function StyleWizard({ salons, onBookingCompleted }: StyleWizardProps) {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Unisex' | 'Non-Binary'>('Unisex');

  // --- STEP 1: HAIR SCANNER STATE ---
  const [selectedPreset, setSelectedPreset] = useState<string>("curly_dry");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<HairAnalysisResult | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // --- STEP 2: OCCASION STATE ---
  const [selectedOccasion, setSelectedOccasion] = useState<string>("Wedding");
  const [isPlanning, setIsPlanning] = useState<boolean>(false);
  const [occasionResult, setOccasionResult] = useState<OccasionPlan | null>(null);

  // --- STEP 3: BUDGET STATE ---
  const [budgetLimit, setBudgetLimit] = useState<number>(3000);
  const [isCalculatingBudget, setIsCalculatingBudget] = useState<boolean>(false);
  const [budgetResult, setBudgetResult] = useState<BudgetRecommendation | null>(null);

  // --- STEP 4: SALON MATCH STATE ---
  const [selectedSalonId, setSelectedSalonId] = useState<string>("");
  const [matchedSalons, setMatchedSalons] = useState<Salon[]>([]);
  const [bookingDrawerOpen, setBookingDrawerOpen] = useState<boolean>(false);
  const [bookingSalon, setBookingSalon] = useState<Salon | null>(null);
  const [bookingService, setBookingService] = useState<string>("");
  const [bookingDate, setBookingDate] = useState<string>("2026-06-25");
  const [bookingTime, setBookingTime] = useState<string>("16:30");
  const [isGroupBooking, setIsGroupBooking] = useState<boolean>(false);
  const [groupSize, setGroupSize] = useState<number>(2);

  // Camera Management
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
      }
    } catch (err) {
      console.error(err);
      setCameraError("Camera access rejected or unavailable. Please upload an image instead.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg");
      setUploadedImage(dataUrl);
      stopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Trigger analysis calls
  const triggerHairScan = async () => {
    setIsScanning(true);
    setScanResult(null);
    try {
      const response = await fetch("/api/analyze-hair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preset: selectedPreset,
          image: uploadedImage
        })
      });
      const data = await response.json();
      setScanResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const triggerOccasionPlanner = async () => {
    setIsPlanning(true);
    setOccasionResult(null);
    try {
      const response = await fetch("/api/plan-occasion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occasion: selectedOccasion, gender })
      });
      const data = await response.json();
      setOccasionResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPlanning(false);
    }
  };

  const triggerBudgetPlanner = async () => {
    setIsCalculatingBudget(true);
    setBudgetResult(null);
    try {
      const response = await fetch("/api/budget-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ budget: budgetLimit, gender })
      });
      const data = await response.json();
      setBudgetResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCalculatingBudget(false);
    }
  };

  // Perform overall matching of salons when entering step 4
  useEffect(() => {
    if (currentStep === 4) {
      // Filter or sort salons based on results
      let filtered = [...salons];
      // Boost scores based on budget if planner was executed
      if (budgetResult) {
        filtered = filtered.sort((a, b) => b.trustScore - a.trustScore);
      }
      setMatchedSalons(filtered);
    }
  }, [currentStep, salons, budgetResult]);

  // Clean camera on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  const resetScanner = () => {
    setUploadedImage(null);
    setScanResult(null);
    stopCamera();
  };

  const handleBookClick = (salon: Salon) => {
    setBookingSalon(salon);
    // Auto populate service
    if (budgetResult) {
      setBookingService(budgetResult.bundleName);
    } else if (scanResult) {
      setBookingService(scanResult.recommendedTreatments[0]?.name || "Unisex Hair Spa");
    } else {
      setBookingService("Signature Styling Cut");
    }
    setBookingDrawerOpen(true);
  };

  const submitBooking = () => {
    if (!bookingSalon) return;
    onBookingCompleted(
      bookingSalon.name,
      bookingService,
      bookingDate,
      bookingTime,
      isGroupBooking
    );
    setBookingDrawerOpen(false);
  };

  const stepNames = ["Hair Diagnostic", "Occasion Styling", "Budget Optimize", "Trust Matching"];

  return (
    <section id="ai-style-wizard" className="py-24 px-4 max-w-7xl mx-auto scroll-mt-20">
      <div className="text-center mb-12">
        <span className="text-[11px] font-mono tracking-widest text-pink-400 bg-pink-500/10 px-3 py-1 rounded-full border border-pink-500/20">
          STYLING REVOLUTION
        </span>
        <h2 className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight mt-4">
          Unisex Interactive AI Studio
        </h2>
        <p className="text-gray-400 max-w-md mx-auto text-sm mt-2 font-mono">
          4 Steps • Zero Compromises • Completely Personalized
        </p>
      </div>

      {/* Modern Step Wizard Tabs */}
      <div className="flex justify-between items-center max-w-3xl mx-auto mb-16 relative">
        <div className="absolute left-0 right-0 h-[2px] bg-white/10 z-0 top-[22px]" />
        {stepNames.map((name, i) => {
          const stepNum = i + 1;
          const isActive = currentStep === stepNum;
          const isCompleted = currentStep > stepNum;

          return (
            <div key={name} className="flex flex-col items-center z-10 relative">
              <button
                id={`wizard-step-tab-${stepNum}`}
                onClick={() => setCurrentStep(stepNum)}
                className={`w-11 h-11 rounded-full flex items-center justify-center font-mono text-sm tracking-wide transition-all border cursor-pointer ${
                  isActive
                    ? "bg-purple-600 text-white border-purple-400 shadow-lg shadow-purple-500/20 scale-110"
                    : isCompleted
                    ? "bg-pink-600 text-white border-pink-500"
                    : "bg-neutral-900 text-gray-500 border-white/10 hover:border-white/30"
                }`}
              >
                {stepNum}
              </button>
              <span
                className={`text-[10px] mt-2 font-mono uppercase tracking-widest transition-colors ${
                  isActive ? "text-purple-400 font-bold" : "text-gray-500"
                }`}
              >
                {name.split(" ")[0]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Main Glass Panel Wizard Card */}
      <div className="glass-panel rounded-3xl p-6 md:p-10 max-w-4xl mx-auto relative overflow-hidden shadow-2xl min-h-[480px]">
        {/* Glow corner decorations */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />

        <AnimatePresence mode="wait">
          {/* STEP 1: HAIR SCANNER */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
                <div>
                  <h3 className="text-2xl font-display font-semibold text-white">
                    Step 1: AI Hair Health Scanner
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Upload a hair portrait or use a preset to diagnose dryness, split-ends, frizz, and dandruff.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setUploadedImage(null);
                      setScanResult(null);
                    }}
                    className="p-2 rounded-lg glass-panel-light text-gray-400 hover:text-white transition-colors cursor-pointer"
                    title="Reset scanner"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Scanner Interactive Box */}
                <div className="space-y-4">
                  <span className="text-xs font-mono tracking-widest text-gray-400 uppercase">
                    Capture or Choose Image Source
                  </span>

                  {cameraActive ? (
                    <div className="relative aspect-video md:aspect-square bg-neutral-950 rounded-2xl overflow-hidden border border-white/10">
                      <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1]" />
                      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
                        <button
                          onClick={capturePhoto}
                          className="px-5 py-2.5 rounded-full bg-pink-600 hover:bg-pink-500 text-xs text-white font-mono uppercase tracking-wider shadow-lg shadow-pink-500/25 cursor-pointer"
                        >
                          Snap Photo
                        </button>
                        <button
                          onClick={stopCamera}
                          className="px-4 py-2.5 rounded-full glass-panel text-xs text-gray-300 font-mono uppercase tracking-wider hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : uploadedImage ? (
                    <div className="relative aspect-video md:aspect-square bg-neutral-950 rounded-2xl overflow-hidden border border-purple-500/30 group">
                      <img src={uploadedImage} alt="Hair capture" className="w-full h-full object-cover" />
                      {isScanning && (
                        <div className="absolute inset-0 bg-purple-500/10 pointer-events-none overflow-hidden">
                          {/* Animated Red Scanning Laser */}
                          <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent shadow-lg shadow-purple-500/50 animate-scanning" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                        <button
                          onClick={resetScanner}
                          className="px-4 py-2 rounded-full glass-panel text-xs text-red-400 hover:text-red-300 font-mono uppercase tracking-widest cursor-pointer"
                        >
                          Remove Photo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-4 bg-white/2 hover:bg-white/3 hover:border-purple-500/30 transition-all min-h-[220px]">
                      <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400">
                        <Camera className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-300 font-medium">Drag hair portrait here</p>
                        <p className="text-xs text-gray-500 mt-1">Or import from your device</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="px-4 py-2 rounded-lg glass-panel text-xs font-mono tracking-widest uppercase hover:bg-white/5 text-gray-300 cursor-pointer"
                        >
                          Browse File
                        </button>
                        <button
                          onClick={startCamera}
                          className="px-4 py-2 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/30 text-purple-200 text-xs font-mono tracking-widest uppercase cursor-pointer"
                        >
                          Use Camera
                        </button>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>
                  )}

                  {cameraError && (
                    <p className="text-xs text-red-400 font-mono mt-2">{cameraError}</p>
                  )}

                  {/* Preset quick picks */}
                  <div className="space-y-2 mt-4">
                    <p className="text-[11px] font-mono text-gray-500 uppercase tracking-widest">
                      Or select dry/frizz template preset:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "curly_dry", label: "Curly & Dehydrated" },
                        { id: "straight_frizzy", label: "Straight & Frizzy" },
                        { id: "beard_patchy", label: "Patchy/Coarse Beard" },
                        { id: "normal_healthy", label: "Glossy Healthy Look" }
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setSelectedPreset(item.id);
                            setUploadedImage(null);
                          }}
                          className={`px-3 py-2 text-xs font-sans rounded-xl border text-left transition-all cursor-pointer ${
                            selectedPreset === item.id && !uploadedImage
                              ? "bg-purple-600/20 border-purple-500/50 text-purple-200 shadow-md"
                              : "glass-panel-light border-white/5 text-gray-400 hover:border-white/10 hover:text-gray-300"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Scanner Diagnostics Output */}
                <div className="glass-panel-light rounded-2xl p-6 border border-white/5 flex flex-col justify-between min-h-[300px]">
                  {isScanning ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
                      <div className="w-10 h-10 border-t-2 border-r-2 border-purple-500 rounded-full animate-spin" />
                      <div>
                        <p className="text-sm text-gray-300 font-mono tracking-widest uppercase">
                          AI Model is Analyzing
                        </p>
                        <p className="text-xs text-gray-500 mt-1 font-mono">
                          Detecting follicles & structural integrity...
                        </p>
                      </div>
                    </div>
                  ) : scanResult ? (
                    <div className="space-y-6">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span className="text-xs font-mono tracking-widest text-emerald-400 uppercase">
                          Diagnosis Diagnostic Report Ready
                        </span>
                      </div>

                      {/* Hair Metrics Progress */}
                      <div className="space-y-4">
                        {[
                          { label: "Dryness Level", val: scanResult.drynessLevel, color: "from-amber-500 to-orange-500" },
                          { label: "Frizz Percentage", val: scanResult.frizzLevel, color: "from-purple-500 to-pink-500" },
                          { label: "Cuticle Damage / Split Ends", val: scanResult.damageLevel, color: "from-rose-500 to-red-500" }
                        ].map((metric) => (
                          <div key={metric.label} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-400">{metric.label}</span>
                              <span className="font-mono text-white font-medium">{metric.val}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-neutral-900 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${metric.val}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className={`h-full bg-gradient-to-r ${metric.color}`}
                              />
                            </div>
                          </div>
                        ))}

                        <div className="flex justify-between text-xs py-2 border-y border-white/5">
                          <span className="text-gray-400">Dandruff Presence:</span>
                          <span className={`font-mono font-medium ${
                            scanResult.dandruffSigns === 'Severe' ? 'text-red-400' :
                            scanResult.dandruffSigns === 'Moderate' ? 'text-orange-400' :
                            scanResult.dandruffSigns === 'Mild' ? 'text-amber-300' : 'text-emerald-400'
                          }`}>{scanResult.dandruffSigns}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-[10px] font-mono tracking-wider text-gray-500 uppercase">Expert Diagnosis:</span>
                        <p className="text-xs text-gray-300 leading-relaxed font-sans bg-black/30 p-3 rounded-lg border border-white/5">
                          {scanResult.diagnosisSummary}
                        </p>
                      </div>

                      {/* Diagnostic recommended treatment */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono tracking-wider text-pink-400 uppercase font-bold">
                          ★ RECOMMENDED TREATMENT IN SALON:
                        </span>
                        {scanResult.recommendedTreatments.map((tr) => (
                          <div key={tr.name} className="p-3 rounded-xl bg-purple-950/10 border border-purple-500/10 space-y-1">
                            <div className="flex justify-between items-center">
                              <h4 className="text-xs font-semibold text-white font-sans">{tr.name}</h4>
                              <span className="text-xs font-mono text-purple-400 font-bold">₹{tr.estimatedCost}</span>
                            </div>
                            <p className="text-[11px] text-gray-400 font-sans leading-relaxed">{tr.description}</p>
                          </div>
                        ))}
                      </div>

                      <p className="text-[9px] text-gray-500 italic mt-2 text-center">
                        *Disclaimer: For informational purposes only. Not a substitute for professional medical/dermatological diagnosis.
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
                      <ShieldCheck className="w-8 h-8 text-neutral-600 animate-pulse" />
                      <div>
                        <p className="text-xs text-gray-400 font-mono tracking-widest uppercase">
                          Diagnostics Idle
                        </p>
                        <p className="text-[11px] text-gray-500 font-mono">
                          Upload your hair photo and click "Analyze" to run scans.
                        </p>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={triggerHairScan}
                    disabled={isScanning}
                    className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 font-display font-medium text-xs tracking-wider text-white uppercase transition-all shadow-lg shadow-purple-500/10 cursor-pointer disabled:opacity-50"
                  >
                    {isScanning ? "Scanning Follicles..." : "Run AI Diagnostics Scanner"}
                  </button>
                </div>
              </div>

              {/* Navigation Footer */}
              <div className="flex justify-between items-center border-t border-white/5 pt-6 mt-10">
                <span className="text-xs text-gray-500 font-mono">STEP 1 OF 4</span>
                <button
                  onClick={() => setCurrentStep(2)}
                  className="px-5 py-2.5 rounded-xl bg-white text-black hover:bg-neutral-200 font-sans font-medium text-xs tracking-wider flex items-center gap-1.5 transition-all uppercase cursor-pointer"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: AI OCCASION PLANNER */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              <div>
                <h3 className="text-2xl font-display font-semibold text-white">
                  Step 2: AI Occasion Planner
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  Specify your gender and select an upcoming special event to get customized aesthetic recommendations.
                </p>
              </div>

              {/* Unisex Gender Switcher */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-mono tracking-widest text-gray-400 uppercase">
                  Select Your Grooming Aesthetic
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'Male', label: "Gentleman / Boys" },
                    { id: 'Female', label: "Ladies / Girls" },
                    { id: 'Unisex', label: "All Gender" },
                    { id: 'Non-Binary', label: "Non-Binary Style" }
                  ].map((genderOption) => (
                    <button
                      key={genderOption.id}
                      onClick={() => setGender(genderOption.id as any)}
                      className={`px-4 py-2 text-xs font-mono tracking-wider rounded-xl border transition-all cursor-pointer ${
                        gender === genderOption.id
                          ? "bg-purple-600 border-purple-500 text-white shadow-lg"
                          : "glass-panel-light border-white/5 text-gray-400 hover:text-white"
                      }`}
                    >
                      {genderOption.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Occasions 3D-Like Grid Selection */}
              <div className="space-y-3">
                <span className="text-xs font-mono tracking-widest text-gray-400 uppercase">
                  Choose Upcoming Occasion
                </span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { id: "Wedding", label: "Wedding", icon: <Gift className="w-5 h-5 text-purple-400" />, desc: "Luxury, formal" },
                    { id: "Interview", label: "Interview", icon: <Briefcase className="w-5 h-5 text-blue-400" />, desc: "Sharp, confident" },
                    { id: "College Farewell", label: "College Farewell", icon: <Heart className="w-5 h-5 text-rose-400" />, desc: "Trendy, expressive" },
                    { id: "Cocktail Party", label: "Night Party", icon: <GlassWater className="w-5 h-5 text-pink-400" />, desc: "Bold, glow, chic" }
                  ].map((occ) => (
                    <button
                      key={occ.id}
                      onClick={() => setSelectedOccasion(occ.id)}
                      className={`p-5 rounded-2xl border text-left flex flex-col gap-3 transition-all relative overflow-hidden group cursor-pointer ${
                        selectedOccasion === occ.id
                          ? "bg-gradient-to-br from-purple-950/20 to-neutral-900 border-purple-500 text-white shadow-xl glow-purple"
                          : "glass-panel border-white/5 text-gray-400 hover:border-white/10 hover:text-gray-300"
                      }`}
                    >
                      {/* Accent corner light */}
                      {selectedOccasion === occ.id && (
                        <div className="absolute top-0 right-0 w-8 h-8 bg-purple-500/20 rounded-full blur" />
                      )}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                        selectedOccasion === occ.id ? "bg-purple-600/20 text-white" : "bg-white/5 group-hover:bg-white/8 text-gray-400"
                      }`}>
                        {occ.icon}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold font-display">{occ.label}</h4>
                        <p className="text-[10px] text-gray-500 font-mono tracking-wider mt-0.5">{occ.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Occasion Recommendation Output Panel */}
              <div className="glass-panel-light rounded-2xl p-6 border border-white/5 min-h-[220px] flex flex-col justify-between">
                {isPlanning ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-10">
                    <div className="w-8 h-8 border-t-2 border-pink-500 rounded-full animate-spin" />
                    <div>
                      <p className="text-xs text-gray-300 font-mono tracking-widest uppercase">
                        AI Stylist Designing Looks
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5 font-mono">
                        Matching current trends for {selectedOccasion} ({gender})...
                      </p>
                    </div>
                  </div>
                ) : occasionResult ? (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-4">
                      <div>
                        <span className="text-[10px] font-mono tracking-widest text-pink-400 uppercase font-semibold">
                          LUXURY RECOMMENDED STYLING BUNDLE:
                        </span>
                        <h4 className="text-lg font-bold font-display text-white mt-1">
                          {occasionResult.groomingPackage}
                        </h4>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-mono text-gray-400 block">ESTIMATED TOTAL:</span>
                        <span className="text-xl font-bold font-mono text-purple-400">
                          ₹{occasionResult.totalCostEstimate}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                        <span className="text-[10px] font-mono tracking-widest text-purple-300 block mb-1">HAIRSTYLE LOOK</span>
                        <p className="text-xs font-semibold text-white">{occasionResult.hairstyle}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                        <span className="text-[10px] font-mono tracking-widest text-pink-300 block mb-1">MAKEUP & SKIN</span>
                        <p className="text-xs font-semibold text-white">{occasionResult.makeup}</p>
                      </div>
                      {occasionResult.beardGrooming ? (
                        <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                          <span className="text-[10px] font-mono tracking-widest text-cyan-300 block mb-1">BEARD & SHAVE</span>
                          <p className="text-xs font-semibold text-white">{occasionResult.beardGrooming}</p>
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                          <span className="text-[10px] font-mono tracking-widest text-gray-400 block mb-1">ACCESSORIES / NAILS</span>
                          <p className="text-xs font-semibold text-gray-400">Custom premium hair glitz or sleek nail buff prep</p>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 mt-4">
                      <span className="text-[10px] font-mono tracking-widest text-gray-500 uppercase">
                        ★ PROFESSIONAL TIPS & COORDINATION:
                      </span>
                      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {occasionResult.stylingTips.map((tip, idx) => (
                          <li key={idx} className="p-3 bg-neutral-900/50 border border-white/5 rounded-lg text-[11px] text-gray-300 leading-relaxed font-sans">
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-10">
                    <Sparkles className="w-6 h-6 text-neutral-600" />
                    <div>
                      <p className="text-xs text-gray-400 font-mono tracking-widest uppercase">
                        Look Planner Ready
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5 font-mono">
                        Select an occasion and run the planner to get high-end recommendations.
                      </p>
                    </div>
                  </div>
                )}

                <button
                  onClick={triggerOccasionPlanner}
                  disabled={isPlanning}
                  className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 font-display font-medium text-xs tracking-wider text-white uppercase transition-all shadow-lg cursor-pointer disabled:opacity-50"
                >
                  {isPlanning ? "Styling look in progress..." : "Design My Look using AI"}
                </button>
              </div>

              {/* Navigation Footer */}
              <div className="flex justify-between items-center border-t border-white/5 pt-6 mt-10">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white font-sans text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <span className="text-xs text-gray-500 font-mono">STEP 2 OF 4</span>
                <button
                  onClick={() => setCurrentStep(3)}
                  className="px-5 py-2.5 rounded-xl bg-white text-black hover:bg-neutral-200 font-sans font-medium text-xs tracking-wider flex items-center gap-1.5 transition-all uppercase cursor-pointer"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: BEAUTY BUDGET PLANNER */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              <div>
                <h3 className="text-2xl font-display font-semibold text-white">
                  Step 3: Beauty Budget Optimizer
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  Adjust the strict budget slider below. AI will dynamically construct a combination package to optimize service values.
                </p>
              </div>

              {/* Interactive Neon Slider */}
              <div className="space-y-4 bg-black/40 p-6 rounded-2xl border border-white/5">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-mono tracking-widest text-gray-400 uppercase">
                    Your Strict Budget Limit
                  </span>
                  <span className="text-2xl font-bold font-mono text-purple-400 bg-purple-500/10 px-3 py-1 rounded-lg border border-purple-500/30">
                    ₹{budgetLimit}
                  </span>
                </div>

                <div className="relative">
                  <input
                    type="range"
                    min="1000"
                    max="10000"
                    step="500"
                    value={budgetLimit}
                    onChange={(e) => setBudgetLimit(Number(e.target.value))}
                    className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                  {/* Slider limits */}
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono tracking-widest uppercase mt-2">
                    <span>₹1,000 MIN</span>
                    <span>₹10,000 MAX</span>
                  </div>
                </div>
              </div>

              {/* Budget results and Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Visual Custom SVG Pie Chart */}
                <div className="glass-panel-light rounded-2xl p-6 border border-white/5 flex flex-col items-center justify-center min-h-[300px]">
                  <span className="text-[10px] font-mono tracking-widest text-gray-500 uppercase mb-4 self-start">
                    AI VALUE ALLOCATION BREAKDOWN
                  </span>

                  {isCalculatingBudget ? (
                    <div className="w-8 h-8 border-t-2 border-blue-500 rounded-full animate-spin" />
                  ) : budgetResult ? (
                    <div className="flex flex-col items-center gap-4 w-full">
                      {/* Beautiful glowing custom SVG Donut Chart */}
                      <div className="relative w-44 h-44">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                          {/* Inner glowing circle */}
                          <circle cx="50" cy="50" r="30" fill="transparent" stroke="rgba(255,255,255,0.02)" strokeWidth="6" />

                          {/* Dynamic rings calculating offsets */}
                          {(() => {
                            let totalVal = budgetResult.allocationData.reduce((acc, curr) => acc + curr.value, 0);
                            let accumulatedPercent = 0;

                            return budgetResult.allocationData.map((slice, i) => {
                              const percent = (slice.value / totalVal) * 100;
                              const radius = 30;
                              const circumference = 2 * Math.PI * radius;
                              const strokeDasharray = `${(percent / 100) * circumference} ${circumference}`;
                              const strokeDashoffset = `${-(accumulatedPercent / 100) * circumference}`;
                              accumulatedPercent += percent;

                              return (
                                <circle
                                  key={slice.category}
                                  cx="50"
                                  cy="50"
                                  r={radius}
                                  fill="transparent"
                                  stroke={slice.color}
                                  strokeWidth="6"
                                  strokeDasharray={strokeDasharray}
                                  strokeDashoffset={strokeDashoffset}
                                  className="transition-all duration-1000 ease-out hover:stroke-[8px]"
                                  style={{ transformOrigin: "50px 50px" }}
                                />
                              );
                            });
                          })()}
                        </svg>

                        {/* Center text with savings and final amount */}
                        <div className="absolute inset-0 flex flex-col justify-center items-center text-center">
                          <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">ACTUAL BILL</span>
                          <span className="text-lg font-bold font-mono text-white">₹{budgetResult.totalCost}</span>
                          <span className="text-[10px] font-sans text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded mt-1">
                            Save ₹{budgetResult.savings}
                          </span>
                        </div>
                      </div>

                      {/* Legends */}
                      <div className="w-full space-y-2 mt-2">
                        {budgetResult.allocationData.map((item) => (
                          <div key={item.category} className="flex justify-between items-center text-xs">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                              <span className="text-gray-300 font-sans">{item.category}</span>
                            </div>
                            <span className="font-mono text-white">₹{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-10 space-y-2">
                      <Sliders className="w-6 h-6 text-neutral-600 mx-auto" />
                      <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">Chart Idle</p>
                    </div>
                  )}
                </div>

                {/* Bundle list */}
                <div className="glass-panel-light rounded-2xl p-6 border border-white/5 flex flex-col justify-between min-h-[300px]">
                  {isCalculatingBudget ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
                      <div className="w-6 h-6 border-t-2 border-purple-500 rounded-full animate-spin" />
                      <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">Bundling Services...</p>
                    </div>
                  ) : budgetResult ? (
                    <div className="space-y-4">
                      <div className="border-b border-white/5 pb-3">
                        <span className="text-[9px] font-mono text-purple-400 uppercase tracking-widest block font-bold">OPTIMIZED BUNDLE</span>
                        <h4 className="text-md font-bold text-white font-display mt-0.5">{budgetResult.bundleName}</h4>
                      </div>

                      <div className="space-y-3">
                        {budgetResult.services.map((serv) => (
                          <div key={serv.name} className="p-3 bg-black/30 border border-white/5 rounded-xl flex justify-between gap-3 items-start">
                            <div className="space-y-0.5">
                              <h5 className="text-xs font-semibold text-white font-sans">{serv.name}</h5>
                              <p className="text-[10px] text-gray-400 leading-relaxed font-sans">{serv.description}</p>
                            </div>
                            <span className="text-xs font-bold font-mono text-purple-300 whitespace-nowrap">₹{serv.price}</span>
                          </div>
                        ))}
                      </div>

                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex justify-between items-center text-xs">
                        <span className="text-emerald-400 font-sans font-medium">LumiStyle Package discount</span>
                        <span className="text-emerald-400 font-mono font-bold">-₹{budgetResult.savings}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-10">
                      <HelpCircle className="w-6 h-6 text-neutral-600" />
                      <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">Waiting for calculations</p>
                    </div>
                  )}

                  <button
                    onClick={triggerBudgetPlanner}
                    disabled={isCalculatingBudget}
                    className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 font-display font-medium text-xs tracking-wider text-white uppercase transition-all shadow-lg cursor-pointer disabled:opacity-50"
                  >
                    {isCalculatingBudget ? "Recalculating..." : "Optimize My Budget Bundle"}
                  </button>
                </div>
              </div>

              {/* Navigation Footer */}
              <div className="flex justify-between items-center border-t border-white/5 pt-6 mt-10">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white font-sans text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <span className="text-xs text-gray-500 font-mono">STEP 3 OF 4</span>
                <button
                  onClick={() => setCurrentStep(4)}
                  className="px-5 py-2.5 rounded-xl bg-white text-black hover:bg-neutral-200 font-sans font-medium text-xs tracking-wider flex items-center gap-1.5 transition-all uppercase cursor-pointer"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: SALON TRUST MATCHING */}
          {currentStep === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              <div>
                <h3 className="text-2xl font-display font-semibold text-white">
                  Step 4: AI Salon Trust Score & Match
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  We've calculated verified scores based on repeat clients, feedback, and schedules. Choose a matched salon below to finalize.
                </p>
              </div>

              {/* Salons list with Progress scores */}
              <div className="space-y-4">
                {matchedSalons.map((salon) => (
                  <div
                    key={salon.id}
                    className="p-5 rounded-3xl bg-neutral-900/60 border border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-white/10 transition-all group relative overflow-hidden"
                  >
                    {/* Salon branding info */}
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/10 shrink-0">
                        <img src={salon.image} alt={salon.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-md font-semibold font-display text-white">{salon.name}</h4>
                          <span className="px-2 py-0.5 rounded bg-purple-500/10 text-[10px] text-purple-300 border border-purple-500/20 font-mono uppercase tracking-wider">
                            {salon.distance} away
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 font-sans">{salon.address}</p>
                        <p className="text-[10px] font-mono text-gray-500">
                          Verified Bookings: {salon.verifiedBookingsCount} • Repeat Rate: {salon.repeatCustomersRate}%
                        </p>
                      </div>
                    </div>

                    {/* Score Progress Circle and Booking button */}
                    <div className="flex items-center gap-6 w-full md:w-auto justify-between border-t md:border-t-0 border-white/5 pt-4 md:pt-0 shrink-0">
                      {/* AI Trust Score Circular Ring */}
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255, 255, 255, 0.03)" strokeWidth="3" />
                            <circle
                              cx="18"
                              cy="18"
                              r="15"
                              fill="none"
                              stroke="url(#purpleGrad)"
                              strokeWidth="3"
                              strokeDasharray={`${salon.trustScore} 100`}
                            />
                            <defs>
                              <linearGradient id="purpleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#a855f7" />
                                <stop offset="100%" stopColor="#f43f5e" />
                              </linearGradient>
                            </defs>
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-white">
                            {salon.trustScore}
                          </div>
                        </div>
                        <div className="text-left leading-none">
                          <span className="text-[9px] font-mono text-pink-400 uppercase tracking-widest block font-bold">AI TRUST SCORE</span>
                          <span className="text-xs text-gray-400 font-sans">{salon.reviewQualityScore} ★ (High Quality)</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleBookClick(salon)}
                        className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-mono tracking-wider text-white uppercase transition-all shadow-md cursor-pointer"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Navigation Footer */}
              <div className="flex justify-between items-center border-t border-white/5 pt-6 mt-10">
                <button
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white font-sans text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <span className="text-xs text-gray-500 font-mono">STEP 4 OF 4</span>
                <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                  ✓ SECURE PLATFORM GUARANTEE
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- SIDE BOOKING DRAWER MODAL --- */}
      {bookingDrawerOpen && bookingSalon && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel w-full max-w-lg rounded-3xl p-6 relative shadow-2xl border border-white/10"
          >
            <h4 className="text-xl font-bold font-display text-white mb-2">
              Book Appointment
            </h4>
            <p className="text-xs text-gray-400 font-sans mb-4">
              Confirm your tailored slot at <span className="text-purple-400 font-bold">{bookingSalon.name}</span>.
            </p>

            <div className="space-y-4">
              {/* Selected service details */}
              <div className="p-3 rounded-xl bg-black/50 border border-white/5 space-y-1">
                <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">Booking Service / Bundle:</span>
                <input
                  type="text"
                  value={bookingService}
                  onChange={(e) => setBookingService(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none border-b border-white/10 focus:border-purple-500 pb-1"
                />
              </div>

              {/* Booking Scheduler and Group Booking */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-black/50 border border-white/5 space-y-1">
                  <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest block">Select Date:</span>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="bg-transparent text-xs text-white focus:outline-none font-mono"
                  />
                </div>
                <div className="p-3 rounded-xl bg-black/50 border border-white/5 space-y-1">
                  <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest block">Select Time:</span>
                  <input
                    type="time"
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="bg-transparent text-xs text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Group booking toggle */}
              <div className="p-4 rounded-xl bg-black/30 border border-white/5 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-400" />
                    <div>
                      <span className="text-xs font-semibold text-white block">Group Booking</span>
                      <span className="text-[9px] text-gray-400 block font-mono">Book shared/overlapping slots for friends or family</span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isGroupBooking}
                    onChange={(e) => setIsGroupBooking(e.target.checked)}
                    className="w-4 h-4 text-purple-600 border-white/10 rounded focus:ring-0 accent-purple-500"
                  />
                </div>

                {isGroupBooking && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="flex justify-between items-center gap-3 border-t border-white/5 pt-3"
                  >
                    <span className="text-xs text-gray-300 font-sans">Number of Guests:</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setGroupSize(Math.max(2, groupSize - 1))}
                        className="w-7 h-7 rounded bg-white/5 hover:bg-white/10 text-white font-bold text-xs"
                      >
                        -
                      </button>
                      <span className="font-mono text-sm text-white px-2">{groupSize}</span>
                      <button
                        onClick={() => setGroupSize(groupSize + 1)}
                        className="w-7 h-7 rounded bg-white/5 hover:bg-white/10 text-white font-bold text-xs"
                      >
                        +
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={submitBooking}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-mono uppercase tracking-wider hover:from-purple-500 hover:to-pink-500 transition-all cursor-pointer"
                >
                  Confirm Appointment
                </button>
                <button
                  onClick={() => setBookingDrawerOpen(false)}
                  className="px-5 py-3 rounded-xl glass-panel text-xs font-mono text-gray-300 hover:text-white transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
