import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { HairAnalysisResult, OccasionPlan, BudgetRecommendation, Salon } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini Client safely
const ai = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    })
  : null;

if (!ai) {
  console.warn("⚠️ GEMINI_API_KEY is not configured or left as default. Using robust local simulation engine.");
} else {
  console.log("✅ Gemini AI Integration Active.");
}

// Seed Salon and Portfolio Data
const SALONS: Salon[] = [
  {
    id: "salon-1",
    name: "Aura Luxury & Unisex Lounge",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800",
    trustScore: 97,
    verifiedBookingsCount: 1240,
    repeatCustomersRate: 88,
    reviewQualityScore: 4.9,
    complaintRate: 1.2,
    distance: "1.2 km",
    currentWaitTime: 5,
    bestTimeToVisit: "4:30 PM",
    address: "7th Avenue, Elite Enclave, Bengaluru",
    phone: "+91 98765 43210",
    emergencyAvailable: true,
    portfolio: [
      {
        id: "port-1-1",
        styleName: "Blonde Balayage Shimmer",
        tag: "Balayage",
        image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80&w=600",
        clientName: "Rohan & Shruti",
        rating: 5.0
      },
      {
        id: "port-1-2",
        styleName: "Textured Crop Fade",
        tag: "Fade Cut",
        image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=600",
        clientName: "Kabir S.",
        rating: 4.9
      },
      {
        id: "port-1-3",
        styleName: "Dewy Elegant Bridal Portrait",
        tag: "Bridal Makeup",
        image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=600",
        clientName: "Meera Nair",
        rating: 5.0
      }
    ]
  },
  {
    id: "salon-2",
    name: "Catalyst Futurist Grooming Co.",
    image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=800",
    trustScore: 94,
    verifiedBookingsCount: 890,
    repeatCustomersRate: 82,
    reviewQualityScore: 4.7,
    complaintRate: 2.1,
    distance: "2.5 km",
    currentWaitTime: 15,
    bestTimeToVisit: "2:00 PM",
    address: "Cyber Square Tech Park, HSR Layout, Bengaluru",
    phone: "+91 91234 56789",
    emergencyAvailable: true,
    portfolio: [
      {
        id: "port-2-1",
        styleName: "Futuristic Wolf Cut with Purple Highlights",
        tag: "Wolf Cut",
        image: "https://images.unsplash.com/photo-1605497746444-ac9dbd39f69c?auto=format&fit=crop&q=80&w=600",
        clientName: "Alisha D.",
        rating: 4.8
      },
      {
        id: "port-2-2",
        styleName: "Sharp Lineup Beard Sculpting",
        tag: "Beard Sculpting",
        image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&q=80&w=600",
        clientName: "Arjun Mehta",
        rating: 4.9
      }
    ]
  },
  {
    id: "salon-3",
    name: "Velvet & Vine Wellness Spa",
    image: "https://images.unsplash.com/photo-1600948836101-f9ffdb5965e4?auto=format&fit=crop&q=80&w=800",
    trustScore: 92,
    verifiedBookingsCount: 650,
    repeatCustomersRate: 79,
    reviewQualityScore: 4.6,
    complaintRate: 1.8,
    distance: "3.1 km",
    currentWaitTime: 25,
    bestTimeToVisit: "11:30 AM",
    address: "Green Glen Meadows, Bellandur, Bengaluru",
    phone: "+91 99887 76655",
    emergencyAvailable: false,
    portfolio: [
      {
        id: "port-3-1",
        styleName: "Glow Skin Facial & Brightening",
        tag: "Facial",
        image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=600",
        clientName: "Zoya Khan",
        rating: 4.7
      }
    ]
  },
  {
    id: "salon-4",
    name: "Neon Edge Barber & Hair Studio",
    image: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=800",
    trustScore: 96,
    verifiedBookingsCount: 1540,
    repeatCustomersRate: 91,
    reviewQualityScore: 4.8,
    complaintRate: 0.9,
    distance: "0.8 km",
    currentWaitTime: 3,
    bestTimeToVisit: "6:00 PM",
    address: "Bustling Boulevard, Indiranagar, Bengaluru",
    phone: "+91 99443 32211",
    emergencyAvailable: true,
    portfolio: [
      {
        id: "port-4-1",
        styleName: "Sleek Undercut with Silver Shade",
        tag: "Fade Cut",
        image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=600",
        clientName: "Chris V.",
        rating: 4.9
      },
      {
        id: "port-4-2",
        styleName: "Messy Pixie Shag",
        tag: "Wolf Cut",
        image: "https://images.unsplash.com/photo-1595894152919-9d84e52f4115?auto=format&fit=crop&q=80&w=600",
        clientName: "Priyanka Sen",
        rating: 4.8
      }
    ]
  },
  {
    id: "salon-5",
    name: "Zenith Clean Cut Lounge",
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800",
    trustScore: 90,
    verifiedBookingsCount: 420,
    repeatCustomersRate: 75,
    reviewQualityScore: 4.5,
    complaintRate: 2.8,
    distance: "4.8 km",
    currentWaitTime: 10,
    bestTimeToVisit: "1:30 PM",
    address: "Serene Way, Koramangala, Bengaluru",
    phone: "+91 91122 33445",
    emergencyAvailable: false,
    portfolio: [
      {
        id: "port-5-1",
        styleName: "Soft Organic Scalp Detox Spa",
        tag: "Hair Spa",
        image: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&q=80&w=600",
        clientName: "Deepak R.",
        rating: 4.6
      }
    ]
  }
];

// Helper to provide robust, realistic simulation data for hair analysis
function getSimulatedHairAnalysis(preset: string): HairAnalysisResult {
  const defaults: Record<string, HairAnalysisResult> = {
    curly_dry: {
      drynessLevel: 85,
      frizzLevel: 75,
      damageLevel: 45,
      dandruffSigns: 'Mild',
      diagnosisSummary: "Your hair shows severe dehydration along the shaft, making it highly porous and prone to frizz. Cuticles are slightly raised, and there are early signs of minor moisture-barrier breakdown on the scalp.",
      recommendedTreatments: [
        { name: "Deep Moisture Infusion Spa", description: "Infuses botanicals, lipids, and steam moisture into dry strands.", estimatedCost: 1800, benefits: ["Hydrates cuticles", "Tames severe frizz", "Improves elasticity"] },
        { name: "Scalp Nourishing Oil Therapy", description: "Hot herbal extract oil massage to soothe dryness and flakes.", estimatedCost: 1200, benefits: ["Calms scalp flaking", "Locks root moisture", "Boosts circulation"] }
      ]
    },
    straight_frizzy: {
      drynessLevel: 65,
      frizzLevel: 85,
      damageLevel: 60,
      dandruffSigns: 'None',
      diagnosisSummary: "Frizz is dominant due to cuticle damage, likely from styling heat. The core structure is straight but highly susceptible to humidity. Scalp health is generally good, but ends are split.",
      recommendedTreatments: [
        { name: "Keratin Smooth Shield", description: "Protein coating treatment to seal open cuticles and block humidity.", estimatedCost: 3500, benefits: ["90% frizz reduction", "Adds premium shine", "Lasts 12+ weeks"] },
        { name: "Split-End Splice Trimming", description: "Precision micro-trimming of damaged hair tips.", estimatedCost: 800, benefits: ["Halts upward shaft splitting", "Restores fluid movement"] }
      ]
    },
    beard_patchy: {
      drynessLevel: 40,
      frizzLevel: 55,
      damageLevel: 30,
      dandruffSigns: 'Moderate',
      diagnosisSummary: "Beard hair is coarse and the underlying skin shows classic 'beardruff' flakes due to sebum build-up. Growth is slightly uneven due to resting hair follicles in patchy zones.",
      recommendedTreatments: [
        { name: "Advanced Beard Spa & Steam", description: "Deep steam purification with sanitizing tea tree oil.", estimatedCost: 900, benefits: ["Eliminates moderate flakes", "Softens coarse whiskers", "Soothes skin"] },
        { name: "Follicle Activator Massage", description: "Infused with peptide beard booster serums and dermarolling.", estimatedCost: 1500, benefits: ["Stimulates blood flow to patchy areas", "Promotes dense hair growth"] }
      ]
    },
    normal_healthy: {
      drynessLevel: 25,
      frizzLevel: 20,
      damageLevel: 15,
      dandruffSigns: 'None',
      diagnosisSummary: "Outstanding balance! Your hair cuticles are flat and well-sealed, reflecting natural light beautifully. Scalp sebum is optimal, with no signs of dandruff or product build-up.",
      recommendedTreatments: [
        { name: "Gloss Booster Treatment", description: "Luminous hydration shine-bath to protect and polish healthy locks.", estimatedCost: 1200, benefits: ["Creates mirror-like luster", "Shields against daily pollution"] }
      ]
    }
  };

  return defaults[preset] || defaults["normal_healthy"];
}

// 1. HEALTHCHECK
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: ai ? "gemini" : "simulation" });
});

// 2. GET SALONS
app.get("/api/salons", (req, res) => {
  res.json(SALONS);
});

// 3. AI HAIR HEALTH SCANNER
app.post("/api/analyze-hair", async (req, res) => {
  const { image, preset } = req.body;

  if (!ai) {
    // Return simulator data with a slight realistic timeout
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return res.json(getSimulatedHairAnalysis(preset || "normal_healthy"));
  }

  try {
    let prompt = "Analyze the hair and scalp state shown. Determine the dryness level (0-100), frizz level (0-100), damage level (0-100), and check for dandruff signs (None, Mild, Moderate, Severe). Recommend 1-2 salon treatments with description, estimated cost (in INR, between ₹500 and ₹4000), and list of benefits.";
    
    let response;
    if (image && image.startsWith("data:")) {
      const base64Data = image.split(",")[1];
      const mimeType = image.split(";")[0].split(":")[1] || "image/jpeg";

      response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          },
          { text: prompt }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              drynessLevel: { type: Type.INTEGER },
              frizzLevel: { type: Type.INTEGER },
              damageLevel: { type: Type.INTEGER },
              dandruffSigns: { type: Type.STRING },
              diagnosisSummary: { type: Type.STRING },
              recommendedTreatments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    estimatedCost: { type: Type.INTEGER },
                    benefits: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    }
                  },
                  required: ["name", "description", "estimatedCost", "benefits"]
                }
              }
            },
            required: ["drynessLevel", "frizzLevel", "damageLevel", "dandruffSigns", "diagnosisSummary", "recommendedTreatments"]
          }
        }
      });
    } else {
      // Prompt based on selected description/preset
      const presetInfo = preset === 'curly_dry' ? 'curly, very dry and brittle hair' :
                         preset === 'straight_frizzy' ? 'straight hair with heavy frizz and split ends' :
                         preset === 'beard_patchy' ? 'coarse beard with patchy growth and dry skin flakes' :
                         'completely normal, shiny and balanced healthy hair';

      response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Given a client with ${presetInfo}, analyze their hair health. Provide dryness, frizz, damage levels from 0 to 100, dandruff signs, a short expert diagnostic paragraph, and salon treatment recommendations in INR.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              drynessLevel: { type: Type.INTEGER },
              frizzLevel: { type: Type.INTEGER },
              damageLevel: { type: Type.INTEGER },
              dandruffSigns: { type: Type.STRING },
              diagnosisSummary: { type: Type.STRING },
              recommendedTreatments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    estimatedCost: { type: Type.INTEGER },
                    benefits: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    }
                  },
                  required: ["name", "description", "estimatedCost", "benefits"]
                }
              }
            },
            required: ["drynessLevel", "frizzLevel", "damageLevel", "dandruffSigns", "diagnosisSummary", "recommendedTreatments"]
          }
        }
      });
    }

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error) {
    console.error("Gemini Hair Analysis failed:", error);
    // Fall back to robust simulation so API call succeeds elegantly
    res.json(getSimulatedHairAnalysis(preset || "curly_dry"));
  }
});

// 4. AI OCCASION PLANNER
app.post("/api/plan-occasion", async (req, res) => {
  const { occasion, gender } = req.body;

  const fallback: OccasionPlan = {
    occasion: occasion || "Wedding",
    gender: gender || "Unisex",
    hairstyle: gender === 'Male' ? "Modern Pompadour with Mid-Skin Fade" : "Classic Hollywood Waves with Deep Side Part",
    makeup: gender === 'Male' ? "Satin Finish Anti-Shine Skin prep" : "Luminous Dewy Skin with Soft Shimmer Eyelids",
    beardGrooming: gender === 'Male' ? "Argan Hot Oil beard softening with sharp laser lineup" : undefined,
    groomingPackage: "The Imperial Wedding Showcase Bundle",
    totalCostEstimate: 4500,
    stylingTips: [
      "Wash hair with a clarifying shampoo 24 hours prior to the event.",
      "Apply high-hold matte pomade on damp hair for long-lasting structural volume.",
      "Wear a button-down shirt so you don't ruin your hair when changing outfits."
    ]
  };

  if (!ai) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return res.json(fallback);
  }

  try {
    const prompt = `Develop a luxury beauty and grooming recommendation for a ${gender} attending a ${occasion}. Suggest a highly specific hairstyle, makeup/skin prep, beard styling (only if Male), a luxury package name, total estimated cost in INR (₹1000 to ₹8000), and 3 critical professional styling tips. Provide response in exact JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            occasion: { type: Type.STRING },
            gender: { type: Type.STRING },
            hairstyle: { type: Type.STRING },
            makeup: { type: Type.STRING },
            beardGrooming: { type: Type.STRING },
            groomingPackage: { type: Type.STRING },
            totalCostEstimate: { type: Type.INTEGER },
            stylingTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["occasion", "gender", "hairstyle", "makeup", "groomingPackage", "totalCostEstimate", "stylingTips"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error) {
    console.error("Gemini Occasion Planner failed:", error);
    res.json(fallback);
  }
});

// 5. BEAUTY BUDGET PLANNER
app.post("/api/budget-planner", async (req, res) => {
  const { budget, gender } = req.body;
  const numBudget = Number(budget) || 3000;

  // Fallback engine
  const haircutPrice = Math.min(600, Math.floor(numBudget * 0.2));
  const spaPrice = Math.floor(numBudget * 0.4);
  const facialPrice = numBudget - haircutPrice - spaPrice - 150; // leaves buffer
  const actualCost = haircutPrice + spaPrice + facialPrice;

  const fallback: BudgetRecommendation = {
    bundleName: "LumiStyle Premium Glow Bundle",
    services: [
      { name: "Precision Styled Cut", price: haircutPrice, description: "Unisex expert scissor haircut tailored to face contours." },
      { name: "Hydrating Scalp Spa", price: spaPrice, description: "Micro-mist deep conditioning to revive dry strands." },
      { name: "Radiant Vitamin-C Facial", price: facialPrice, description: "Gentle cleanse and glow mask to boost skin tone." }
    ],
    totalCost: actualCost,
    savings: 450,
    allocationData: [
      { category: "Hair Styling", value: haircutPrice, color: "#a855f7" },
      { category: "Hair Spa", value: spaPrice, color: "#f43f5e" },
      { category: "Skin Facial", value: facialPrice, color: "#3b82f6" }
    ]
  };

  if (!ai) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return res.json(fallback);
  }

  try {
    const prompt = `We have a strict total budget of ₹${numBudget} INR for a ${gender || 'unisex'} client. Calculate an ideal 3-service salon package bundle that fits perfectly within the budget (the totalCost must be less than or equal to ₹${numBudget}). Specify details in INR: bundleName, services (name, price, short description), totalCost, savings amount compared to individual booking, and allocationData (category, value in INR, color code in hex) for a visual pie chart.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bundleName: { type: Type.STRING },
            services: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  price: { type: Type.INTEGER },
                  description: { type: Type.STRING }
                },
                required: ["name", "price", "description"]
              }
            },
            totalCost: { type: Type.INTEGER },
            savings: { type: Type.INTEGER },
            allocationData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  value: { type: Type.INTEGER },
                  color: { type: Type.STRING }
                },
                required: ["category", "value", "color"]
              }
            }
          },
          required: ["bundleName", "services", "totalCost", "savings", "allocationData"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error) {
    console.error("Gemini Budget Planner failed:", error);
    res.json(fallback);
  }
});

// 6. PRICE ESTIMATOR WIDGET
app.post("/api/estimate-price", (req, res) => {
  const { length, service, condition } = req.body;
  
  let basePrice = 1200;
  if (service === "Hair Color") basePrice = 2500;
  else if (service === "Smoothening / Keratin") basePrice = 4000;
  else if (service === "Dandruff Treatment") basePrice = 1500;
  else if (service === "Beard Grooming / Spa") basePrice = 800;

  let lengthMultiplier = 1.0;
  if (length === "Medium") lengthMultiplier = 1.25;
  if (length === "Long") lengthMultiplier = 1.5;

  let conditionCost = 0;
  if (condition === "Damaged") conditionCost = 400; // needs bond protectors
  if (condition === "Chemically Treated") conditionCost = 250;

  const lowRange = Math.floor((basePrice * lengthMultiplier) + conditionCost);
  const highRange = Math.floor(lowRange * 1.25);

  res.json({
    service,
    length,
    condition,
    estimatedRange: `₹${lowRange} – ₹${highRange}`,
    breakdown: {
      baseCost: Math.floor(basePrice * lengthMultiplier),
      protectionAddon: conditionCost,
      taxGST: Math.floor(lowRange * 0.18)
    }
  });
});

// 7. EMERGENCY BOOKING PANIC BUTTON
app.post("/api/emergency-booking", (req, res) => {
  const openSalons = SALONS.filter(s => s.emergencyAvailable).map(s => ({
    id: s.id,
    name: s.name,
    distance: s.distance,
    currentWaitTime: s.currentWaitTime,
    travelTime: "12 mins",
    availableSlot: "Immediate (within 15 mins)",
    panicRate: "₹350 Rush Fee Applied"
  }));

  res.json({
    success: true,
    message: "Panic mode activated! 3 nearby salons with instant slots found.",
    results: openSalons
  });
});

// Mount Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 LumiStyle AI server running at http://localhost:${PORT}`);
  });
}

startServer();
