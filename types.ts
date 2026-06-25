export interface HairAnalysisResult {
  drynessLevel: number; // 0 to 100
  frizzLevel: number; // 0 to 100
  damageLevel: number; // 0 to 100
  dandruffSigns: 'None' | 'Mild' | 'Moderate' | 'Severe';
  diagnosisSummary: string;
  recommendedTreatments: {
    name: string;
    description: string;
    estimatedCost: number;
    benefits: string[];
  }[];
}

export interface OccasionPlan {
  occasion: string;
  gender: 'Male' | 'Female' | 'Unisex' | 'Non-Binary';
  hairstyle: string;
  makeup: string;
  beardGrooming?: string;
  groomingPackage: string;
  totalCostEstimate: number;
  stylingTips: string[];
}

export interface BudgetRecommendation {
  bundleName: string;
  services: {
    name: string;
    price: number;
    description: string;
  }[];
  totalCost: number;
  savings: number;
  allocationData: {
    category: string;
    value: number;
    color: string;
  }[];
}

export interface Salon {
  id: string;
  name: string;
  image: string;
  trustScore: number;
  verifiedBookingsCount: number;
  repeatCustomersRate: number; // percentage
  reviewQualityScore: number; // 0 to 5
  complaintRate: number; // percentage
  distance: string;
  currentWaitTime: number; // minutes
  bestTimeToVisit: string;
  address: string;
  phone: string;
  emergencyAvailable: boolean;
  portfolio: {
    id: string;
    styleName: string;
    tag: string;
    image: string;
    clientName: string;
    rating: number;
  }[];
}
