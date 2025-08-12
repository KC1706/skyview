import { ViewPreference } from "@shared/schema";
import { CityData } from "./city-data";

// Flight scenic view analysis based on route, timing, and geography
export interface ScenicAnalysis {
  scenicViews: ViewPreference[];
  bestViewingSide: 'left' | 'right' | 'both';
  scenicScore: number;
  description: string;
  highlights: string[];
}

export function analyzeScenicViews(
  departureCity: CityData,
  destinationCity: CityData,
  flightDate: Date,
  departureTime: Date
): ScenicAnalysis {
  const scenicViews: ViewPreference[] = [];
  const highlights: string[] = [];
  let scenicScore = 0;
  let bestViewingSide: 'left' | 'right' | 'both' = 'both';

  // Calculate flight direction
  const deltaLng = destinationCity.lng - departureCity.lng;
  const deltaLat = destinationCity.lat - departureCity.lat;
  const bearing = (Math.atan2(deltaLng, deltaLat) * 180 / Math.PI + 360) % 360;

  // Determine general direction
  const isEastbound = deltaLng > 0;
  const isNorthbound = deltaLat > 0;
  const isCrossing = Math.abs(deltaLng) > 30; // Significant longitude change
  
  // Time analysis for sunrise/sunset
  const hour = departureTime.getHours();
  const isEarlyMorning = hour >= 5 && hour <= 8;
  const isEvening = hour >= 17 && hour <= 20;

  // SUNRISE ANALYSIS
  if (isEarlyMorning) {
    scenicViews.push("sunrise");
    scenicScore += 25;
    highlights.push("Perfect timing for sunrise views");
    
    if (isEastbound) {
      bestViewingSide = 'right';
      scenicScore += 10;
      highlights.push("Flying towards the sunrise - spectacular eastern views");
    }
  }

  // SUNSET ANALYSIS
  if (isEvening) {
    scenicViews.push("sunset");
    scenicScore += 25;
    highlights.push("Evening departure ideal for sunset viewing");
    
    if (!isEastbound) {
      bestViewingSide = bestViewingSide === 'right' ? 'both' : 'left';
      scenicScore += 10;
      highlights.push("Western sunset views along the flight path");
    }
  }

  // OCEAN VIEWS ANALYSIS
  const oceanRoutes = [
    // Trans-Atlantic routes
    { from: ["New York", "Boston", "Miami"], to: ["London", "Paris", "Madrid", "Rome"] },
    // Trans-Pacific routes  
    { from: ["Los Angeles", "San Francisco", "Seattle"], to: ["Tokyo", "Hong Kong", "Singapore"] },
    // European coastal routes
    { from: ["London", "Amsterdam"], to: ["Barcelona", "Rome", "Athens"] },
    // Asian coastal routes
    { from: ["Mumbai", "Delhi"], to: ["Bangkok", "Singapore", "Hong Kong"] }
  ];

  const hasOceanViews = oceanRoutes.some(route => 
    route.from.some(city => departureCity.name.includes(city)) &&
    route.to.some(city => destinationCity.name.includes(city))
  ) || Math.abs(deltaLng) > 50; // Long-haul likely over ocean

  if (hasOceanViews) {
    scenicViews.push("ocean");
    scenicScore += 20;
    highlights.push("Extended ocean views during cruise altitude");
  }

  // LANDMARKS ANALYSIS
  const landmarkRoutes = {
    // European landmarks
    "Alps": [
      { cities: ["London", "Paris", "Berlin"], destinations: ["Rome", "Vienna", "Zurich"] }
    ],
    "Mediterranean": [
      { cities: ["London", "Paris", "Berlin"], destinations: ["Barcelona", "Rome", "Athens"] }
    ],
    // American landmarks
    "Rocky Mountains": [
      { cities: ["Chicago", "New York"], destinations: ["Los Angeles", "San Francisco", "Denver"] }
    ],
    "Grand Canyon": [
      { cities: ["Chicago", "New York"], destinations: ["Los Angeles", "Las Vegas"] }
    ],
    // Asian landmarks
    "Himalayas": [
      { cities: ["Delhi", "Mumbai"], destinations: ["Bangkok", "Singapore"] }
    ]
  };

  Object.entries(landmarkRoutes).forEach(([landmark, routes]) => {
    const hasLandmarkRoute = routes.some(route =>
      route.cities.some(city => departureCity.name.includes(city)) &&
      route.destinations.some(city => destinationCity.name.includes(city))
    );

    if (hasLandmarkRoute) {
      scenicViews.push("landmarks");
      scenicScore += 15;
      highlights.push(`${landmark} visible during flight path`);
    }
  });

  // Adjust viewing side based on geography
  if (isNorthbound && !isEastbound) {
    bestViewingSide = 'left'; // Flying northwest
  } else if (isNorthbound && isEastbound) {
    bestViewingSide = 'right'; // Flying northeast
  }

  // Bonus points for unique combinations
  if (scenicViews.length >= 2) {
    scenicScore += 10;
    highlights.push("Multiple scenic viewing opportunities");
  }

  // Cap the score at 100
  scenicScore = Math.min(scenicScore, 100);

  let description = `This ${Math.round(Math.sqrt(deltaLat * deltaLat + deltaLng * deltaLng) * 111)} km flight `;
  
  if (scenicViews.length > 0) {
    description += `offers excellent ${scenicViews.join(", ")} viewing opportunities`;
  } else {
    description += `provides standard aerial views`;
    scenicScore = Math.max(scenicScore, 30); // Minimum score for any flight
  }

  if (scenicScore >= 70) {
    description += " with exceptional scenic potential.";
  } else if (scenicScore >= 50) {
    description += " with good scenic value.";
  } else {
    description += " with moderate scenic interest.";
  }

  return {
    scenicViews,
    bestViewingSide,
    scenicScore,
    description,
    highlights
  };
}