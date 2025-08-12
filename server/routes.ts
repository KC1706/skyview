import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { flightSearchSchema, insertFlightSchema, type FlightSearch, type ViewPreference } from "@shared/schema";
import { z } from "zod";
import { flightScraper, type FlightSearchParams } from "./flight-scraper";

// City coordinates database (simplified)
const CITY_COORDINATES: Record<string, { lat: number; lng: number; timezone: string }> = {
  "new york": { lat: 40.7128, lng: -74.0060, timezone: "America/New_York" },
  "london": { lat: 51.5074, lng: -0.1278, timezone: "Europe/London" },
  "paris": { lat: 48.8566, lng: 2.3522, timezone: "Europe/Paris" },
  "tokyo": { lat: 35.6762, lng: 139.6503, timezone: "Asia/Tokyo" },
  "los angeles": { lat: 34.0522, lng: -118.2437, timezone: "America/Los_Angeles" },
  "dubai": { lat: 25.2048, lng: 55.2708, timezone: "Asia/Dubai" },
  "sydney": { lat: -33.8688, lng: 151.2093, timezone: "Australia/Sydney" },
  "berlin": { lat: 52.5200, lng: 13.4050, timezone: "Europe/Berlin" },
  "singapore": { lat: 1.3521, lng: 103.8198, timezone: "Asia/Singapore" },
  "mumbai": { lat: 19.0760, lng: 72.8777, timezone: "Asia/Kolkata" }
};

function calculateSunPosition(lat: number, lng: number, date: Date) {
  // Simplified sun position calculation
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const solarDeclination = 23.45 * Math.sin((360 * (284 + dayOfYear) / 365) * Math.PI / 180);
  
  // Calculate sunrise and sunset times (simplified)
  const hourAngle = Math.acos(-Math.tan(lat * Math.PI / 180) * Math.tan(solarDeclination * Math.PI / 180));
  const sunriseHour = 12 - (hourAngle * 180 / Math.PI) / 15;
  const sunsetHour = 12 + (hourAngle * 180 / Math.PI) / 15;
  
  const sunrise = new Date(date);
  sunrise.setHours(Math.floor(sunriseHour), (sunriseHour % 1) * 60);
  
  const sunset = new Date(date);
  sunset.setHours(Math.floor(sunsetHour), (sunsetHour % 1) * 60);
  
  return { sunrise, sunset };
}

function calculateFlightDirection(depCoords: { lat: number; lng: number }, destCoords: { lat: number; lng: number }): number {
  const dLng = (destCoords.lng - depCoords.lng) * Math.PI / 180;
  const lat1 = depCoords.lat * Math.PI / 180;
  const lat2 = destCoords.lat * Math.PI / 180;
  
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  
  let bearing = Math.atan2(y, x) * 180 / Math.PI;
  return (bearing + 360) % 360;
}

function generateSeatRecommendations(
  flightPath: any, 
  viewPreferences: ViewPreference[], 
  flightTime: Date,
  flightDirection: number
): Array<{ seatNumber: string; score: number; reasons: string[]; viewType: ViewPreference; optimalViewTime?: Date }> {
  const recommendations = [];
  const { sunrise, sunset } = flightPath;
  
  // Aircraft configuration (simplified)
  const leftSideSeats = ['A', 'B', 'C'];
  const rightSideSeats = ['D', 'E', 'F'];
  
  for (const preference of viewPreferences) {
    for (let row = 1; row <= 30; row++) {
      let bestSide: string[];
      let score = 50; // Base score
      let reasons: string[] = [];
      let optimalViewTime: Date | undefined;
      
      if (preference === 'sunrise') {
        // Determine which side will see sunrise based on flight direction
        const sunriseBearing = 90; // East
        const relativeBearing = (sunriseBearing - flightDirection + 360) % 360;
        bestSide = relativeBearing < 180 ? rightSideSeats : leftSideSeats;
        score += 30;
        reasons.push(`Perfect ${preference} view`);
        optimalViewTime = sunrise;
      } else if (preference === 'sunset') {
        // Determine which side will see sunset based on flight direction
        const sunsetBearing = 270; // West
        const relativeBearing = (sunsetBearing - flightDirection + 360) % 360;
        bestSide = relativeBearing < 180 ? rightSideSeats : leftSideSeats;
        score += 25;
        reasons.push(`Excellent ${preference} view`);
        optimalViewTime = sunset;
      } else {
        // For landmarks and ocean, consider flight path
        bestSide = Math.random() > 0.5 ? leftSideSeats : rightSideSeats;
        score += 15;
        reasons.push(`Good ${preference} visibility`);
      }
      
      // Window seats get higher scores
      const windowSeats = [bestSide[0], bestSide[2]]; // A, C or D, F
      
      for (const seatLetter of bestSide) {
        const isWindow = windowSeats.includes(seatLetter);
        let seatScore = score;
        
        if (isWindow) {
          seatScore += 20;
          reasons.push('Window seat');
        }
        
        // Rows 6-20 are generally better (avoid wings)
        if (row >= 6 && row <= 20) {
          seatScore += 10;
          reasons.push('Clear wing view');
        }
        
        // Add some randomness for weather and other factors
        seatScore += Math.floor(Math.random() * 10) - 5;
        seatScore = Math.max(0, Math.min(100, seatScore));
        
        recommendations.push({
          seatNumber: `${row}${seatLetter}`,
          score: seatScore,
          reasons: [...reasons],
          viewType: preference,
          optimalViewTime
        });
      }
    }
  }
  
  // Sort by score and return top recommendations
  return recommendations.sort((a, b) => b.score - a.score).slice(0, 10);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Search flights and get seat recommendations
  app.post("/api/flights/search", async (req, res) => {
    try {
      const searchData = flightSearchSchema.parse(req.body);
      
      // Enhanced city coordinate lookup with flexible matching
      const findCityCoords = (cityName: string) => {
        const normalized = cityName.toLowerCase().trim();
        
        // Direct lookup in existing coordinates
        for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
          if (normalized.includes(city.toLowerCase()) || city.toLowerCase().includes(normalized)) {
            return coords;
          }
        }
        
        // Extended city matching for common cities not in CITY_COORDINATES
        const extendedCities: any = {
          'tokyo': { lat: 35.6762, lng: 139.6503 },
          'osaka': { lat: 34.6937, lng: 135.5023 },
          'seoul': { lat: 37.5665, lng: 126.9780 },
          'taipei': { lat: 25.0330, lng: 121.5654 },
          'manila': { lat: 14.5995, lng: 120.9842 },
          'jakarta': { lat: -6.2088, lng: 106.8456 },
          'kuala lumpur': { lat: 3.1390, lng: 101.6869 },
          'doha': { lat: 25.2854, lng: 51.5310 },
          'abu dhabi': { lat: 24.4539, lng: 54.3773 },
          'riyadh': { lat: 24.7136, lng: 46.6753 },
          'tel aviv': { lat: 32.0853, lng: 34.7818 },
          'johannesburg': { lat: -26.2041, lng: 28.0473 },
          'cape town': { lat: -33.9249, lng: 18.4241 },
          'vancouver': { lat: 49.2827, lng: -123.1207 },
          'toronto': { lat: 43.6532, lng: -79.3832 },
          'las vegas': { lat: 36.1699, lng: -115.1398 },
          'denver': { lat: 39.7392, lng: -104.9903 },
          'atlanta': { lat: 33.7490, lng: -84.3880 },
          'dallas': { lat: 32.7767, lng: -96.7970 },
          'houston': { lat: 29.7604, lng: -95.3698 },
          'kolkata': { lat: 22.5726, lng: 88.3639 },
          'calcutta': { lat: 22.5726, lng: 88.3639 },
          'chennai': { lat: 13.0827, lng: 80.2707 },
          'madras': { lat: 13.0827, lng: 80.2707 },
          'pune': { lat: 18.5204, lng: 73.8567 },
          'ahmedabad': { lat: 23.0225, lng: 72.5714 },
          'jaipur': { lat: 26.9124, lng: 75.7873 },
          'kochi': { lat: 9.9312, lng: 76.2673 },
          'cochin': { lat: 9.9312, lng: 76.2673 },
          'goa': { lat: 15.3804, lng: 73.8370 },
          'zurich': { lat: 47.3769, lng: 8.5417 },
          'vienna': { lat: 48.2082, lng: 16.3738 },
          'barcelona': { lat: 41.3851, lng: 2.1734 },
          'milan': { lat: 45.4642, lng: 9.1900 },
          'munich': { lat: 48.1351, lng: 11.5820 },
          'frankfurt': { lat: 50.1109, lng: 8.6821 },
          'istanbul': { lat: 41.0082, lng: 28.9784 },
          'constantinople': { lat: 41.0082, lng: 28.9784 }
        };
        
        for (const [city, coords] of Object.entries(extendedCities)) {
          if (normalized.includes(city) || city.includes(normalized)) {
            return coords;
          }
        }
        
        return null;
      };

      const depCoords = findCityCoords(searchData.departure);
      const destCoords = findCityCoords(searchData.destination);

      if (!depCoords || !destCoords) {
        return res.status(400).json({ 
          message: `Unable to find coordinates for the specified cities. Please try major city names like "Mumbai", "London", "Tokyo", etc.` 
        });
      }
      
      // Scrape real flight data
      const scrapedFlights = await flightScraper.getFlights({
        departure: searchData.departure,
        destination: searchData.destination,
        date: searchData.flightDate
      });
      
      const allFlightResults = [];
      
      // Process first available flight or use fallback
      const targetFlight = scrapedFlights.length > 0 ? scrapedFlights[0] : null;
      
      let flight;
      if (targetFlight) {
        // Create flight with real data
        flight = await storage.createFlight({
          flightNumber: targetFlight.flightNumber,
          airline: targetFlight.airline,
          departure: searchData.departure,
          destination: searchData.destination,
          departureTime: targetFlight.departureTime,
          arrivalTime: targetFlight.arrivalTime,
          flightDate: new Date(searchData.flightDate),
          duration: targetFlight.duration,
          price: targetFlight.price,
          aircraft: targetFlight.aircraft,
          stops: targetFlight.stops
        });
      } else {
        // Fallback to original implementation
        const flightDate = new Date(searchData.flightDate + 'T09:00:00');
        const arrivalTime = new Date(flightDate.getTime() + 8 * 60 * 60 * 1000);
        flight = await storage.createFlight({
          departure: searchData.departure,
          destination: searchData.destination,
          departureTime: flightDate,
          arrivalTime,
          flightDate: new Date(searchData.flightDate)
        });
      }
      
      // Calculate flight path
      const flightDirection = calculateFlightDirection(depCoords, destCoords);
      const flightDate = flight.departureTime;
      const sunTimes = calculateSunPosition(
        (depCoords.lat + destCoords.lat) / 2, 
        (depCoords.lng + destCoords.lng) / 2, 
        flightDate
      );
      
      const flightPath = await storage.createFlightPath({
        flightId: flight.id,
        departureCoordinates: `${depCoords.lat},${depCoords.lng}`,
        destinationCoordinates: `${destCoords.lat},${destCoords.lng}`,
        pathCoordinates: [
          `${depCoords.lat},${depCoords.lng}`,
          `${(depCoords.lat + destCoords.lat) / 2},${(depCoords.lng + destCoords.lng) / 2}`,
          `${destCoords.lat},${destCoords.lng}`
        ],
        flightDirection,
        sunriseTime: sunTimes.sunrise,
        sunsetTime: sunTimes.sunset,
        weatherConditions: "Clear Skies",
        visibility: "Excellent",
        cloudCover: Math.floor(Math.random() * 30) // 0-30% cloud cover
      });
      
      // Generate seat recommendations
      const seatRecs = generateSeatRecommendations(
        { ...flightPath, ...sunTimes },
        searchData.viewPreferences,
        flightDate,
        flightDirection
      );
      
      // Store recommendations
      const storedRecommendations = [];
      for (const rec of seatRecs) {
        const stored = await storage.createSeatRecommendation({
          flightId: flight.id,
          seatNumber: rec.seatNumber,
          score: rec.score,
          reasons: rec.reasons,
          viewType: rec.viewType,
          optimalViewTime: rec.optimalViewTime
        });
        storedRecommendations.push(stored);
      }
      
      // Include all available flights with scenic analysis
      const availableFlights = scrapedFlights.map(sf => {
        // Analyze scenic views for each flight
        const scenicViews = analyzeScenicViewsForFlight(sf, depCoords, destCoords, searchData.flightDate);
        
        return {
          flightNumber: sf.flightNumber,
          airline: sf.airline,
          departureTime: sf.departureTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          arrivalTime: sf.arrivalTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          duration: sf.duration,
          price: sf.price,
          aircraft: sf.aircraft,
          stops: sf.stops,
          scenicViews: scenicViews.views,
          scenicScore: scenicViews.score,
          bestViewingSide: scenicViews.side
        };
      });
      
      res.json({
        flight,
        flightPath,
        recommendations: storedRecommendations,
        availableFlights,
        totalFlightsFound: scrapedFlights.length
      });
      
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Flight search error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get flight details by ID
  app.get("/api/flights/:id", async (req, res) => {
    try {
      const flight = await storage.getFlight(req.params.id);
      if (!flight) {
        return res.status(404).json({ message: "Flight not found" });
      }
      
      const flightPath = await storage.getFlightPath(flight.id);
      const recommendations = await storage.getSeatRecommendationsByFlight(flight.id);
      
      res.json({
        flight,
        flightPath,
        recommendations
      });
    } catch (error) {
      console.error("Get flight error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get supported cities
  app.get("/api/cities", async (req, res) => {
    const cities = Object.keys(CITY_COORDINATES).map(city => ({
      name: city.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
      value: city
    }));
    res.json(cities);
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Enhanced scenic view analysis function
function analyzeScenicViewsForFlight(flight: any, depCoords: any, destCoords: any, flightDate: string) {
  const views: string[] = [];
  let score = 30; // Base score
  let side: 'left' | 'right' | 'both' = 'both';

  // Calculate flight direction and distance
  const deltaLng = destCoords.lng - depCoords.lng;
  const deltaLat = destCoords.lat - depCoords.lat;
  const distance = Math.sqrt(deltaLat * deltaLat + deltaLng * deltaLng) * 111; // Approx km
  const bearing = (Math.atan2(deltaLng, deltaLat) * 180 / Math.PI + 360) % 360;
  
  const isEastbound = deltaLng > 0;
  const isNorthbound = deltaLat > 0;
  const isLongHaul = distance > 3000; // 3000km+ is long-haul
  const isCrossConti = Math.abs(deltaLng) > 40; // Cross-continental

  // Precise time analysis based on actual flight times
  const depHour = flight.departureTime.getHours();
  const depMinutes = flight.departureTime.getMinutes();
  const arrHour = flight.arrivalTime?.getHours() || (depHour + 8) % 24;
  
  // Calculate flight duration in hours
  const flightDuration = flight.duration ? 
    parseFloat(flight.duration.replace(/[^\d.]/g, '')) : 
    Math.max(2, distance / 800); // Estimate based on distance

  // SUNRISE ANALYSIS (5:30 AM - 7:30 AM optimal)
  const sunriseWindow = (depHour >= 5 && depHour <= 7) || 
                       (depHour === 4 && depMinutes >= 30) ||
                       (depHour === 7 && depMinutes <= 30);
  
  if (sunriseWindow) {
    views.push('sunrise');
    score += 30;
    
    // Best sunrise viewing from right side when flying east/northeast
    if (isEastbound && (bearing >= 0 && bearing <= 120)) {
      side = 'right';
      score += 15;
    }
    // Sunrise visible from left when flying southeast
    else if (isEastbound && bearing > 120 && bearing <= 180) {
      side = 'left'; 
      score += 10;
    }
  }

  // SUNSET ANALYSIS (5:00 PM - 8:00 PM optimal)
  const sunsetWindow = (depHour >= 17 && depHour <= 20) ||
                       (arrHour >= 17 && arrHour <= 20);
  
  if (sunsetWindow) {
    views.push('sunset');
    score += 30;
    
    // Best sunset viewing from left side when flying west/northwest
    if (!isEastbound && (bearing >= 180 && bearing <= 300)) {
      side = side === 'right' ? 'both' : 'left';
      score += 15;
    }
    // Sunset visible from right when flying southwest
    else if (!isEastbound && bearing > 300) {
      side = side === 'left' ? 'both' : 'right';
      score += 10;
    }
  }

  // OCEAN VIEWS ANALYSIS - Based on actual routes over water
  const oceanRoutes = [
    // Trans-Atlantic
    { regions: ['europe', 'north america'], score: 35 },
    // Trans-Pacific  
    { regions: ['asia', 'north america', 'oceania'], score: 35 },
    // Arabian Sea/Indian Ocean
    { regions: ['middle east', 'south asia', 'southeast asia'], score: 25 },
    // Mediterranean
    { regions: ['europe', 'north africa'], score: 20 }
  ];

  // Determine regions based on coordinates
  const getRegion = (coords: any) => {
    if (coords.lat > 35 && coords.lng > -10 && coords.lng < 40) return 'europe';
    if (coords.lat > 25 && coords.lng < -60) return 'north america';
    if (coords.lat > 10 && coords.lng > 60 && coords.lng < 140) return 'south asia';
    if (coords.lat > -10 && coords.lng > 90 && coords.lng < 180) return 'southeast asia';
    if (coords.lat > 15 && coords.lng > 25 && coords.lng < 60) return 'middle east';
    if (coords.lat < -10 && coords.lng > 110) return 'oceania';
    if (coords.lat < 35 && coords.lat > 15 && coords.lng > -10 && coords.lng < 40) return 'north africa';
    return 'other';
  };

  const depRegion = getRegion(depCoords);
  const destRegion = getRegion(destCoords);

  // Check for ocean routes
  const hasOceanRoute = oceanRoutes.some(route => 
    route.regions.includes(depRegion) && route.regions.includes(destRegion)
  ) || isLongHaul;

  if (hasOceanRoute || isCrossConti) {
    views.push('ocean');
    score += isLongHaul ? 25 : 15;
  }

  // LANDMARKS ANALYSIS - Based on geographic features along route
  const landmarkRoutes = [
    // European Alps
    { dep: ['europe'], dest: ['europe'], landmarks: ['Swiss Alps', 'Mont Blanc', 'Matterhorn'], score: 25,
      condition: (d: any, dest: any) => (Math.abs(d.lat - 46) < 8 && d.lng > 6 && d.lng < 14) || (Math.abs(dest.lat - 46) < 8 && dest.lng > 6 && dest.lng < 14),
      description: 'Snow-capped Alpine peaks and glacial valleys' },
    
    // Himalayas - India/Nepal/Tibet routes
    { dep: ['south asia'], dest: ['south asia', 'southeast asia'], landmarks: ['Himalayas', 'Mount Everest', 'K2'], score: 30,
      condition: (d: any, dest: any) => (d.lat > 27 && d.lat < 36 && d.lng > 75 && d.lng < 90) || (dest.lat > 27 && dest.lat < 36 && dest.lng > 75 && dest.lng < 90),
      description: 'World\'s highest mountain peaks and dramatic ridgelines' },
    
    // Rocky Mountains - North America
    { dep: ['north america'], dest: ['north america'], landmarks: ['Rocky Mountains', 'Grand Canyon'], score: 22,
      condition: (d: any, dest: any) => (Math.abs(d.lng + 105) < 20 && d.lat > 35) || (Math.abs(dest.lng + 105) < 20 && dest.lat > 35),
      description: 'Rugged mountain ranges and desert canyons' },
    
    // Mediterranean Sea
    { dep: ['europe'], dest: ['europe', 'north africa'], landmarks: ['Mediterranean Sea', 'Greek Islands', 'Italian Coastline'], score: 18,
      condition: (d: any, dest: any) => (d.lat > 30 && d.lat < 45 && d.lng > -5 && d.lng < 35),
      description: 'Turquoise waters, islands, and historic coastlines' },
    
    // Arabian Desert & Persian Gulf
    { dep: ['middle east'], dest: ['middle east', 'south asia'], landmarks: ['Arabian Desert', 'Persian Gulf', 'Dubai Skyline'], score: 20,
      condition: (d: any, dest: any) => (d.lat > 20 && d.lat < 35 && d.lng > 40 && d.lng < 60),
      description: 'Vast desert landscapes and modern city skylines' },
    
    // Pacific Island Chains
    { dep: ['oceania', 'north america'], dest: ['asia', 'oceania'], landmarks: ['Pacific Islands', 'Coral Reefs'], score: 25,
      condition: (d: any, dest: any) => Math.abs(d.lng - dest.lng) > 100 && ((d.lng > 140 && d.lng < 180) || (dest.lng > 140 && dest.lng < 180)),
      description: 'Tropical islands and coral atolls in deep blue ocean' },
    
    // Iceland & Greenland
    { dep: ['europe', 'north america'], dest: ['europe', 'north america'], landmarks: ['Iceland Glaciers', 'Greenland Ice Sheet'], score: 28,
      condition: (d: any, dest: any) => (d.lat > 60 && Math.abs(d.lng + 20) < 30) || (dest.lat > 60 && Math.abs(dest.lng + 20) < 30),
      description: 'Glaciers, fjords, and pristine Arctic landscapes' },
    
    // Andes Mountains
    { dep: ['south america'], dest: ['south america'], landmarks: ['Andes Mountains', 'Patagonia'], score: 24,
      condition: (d: any, dest: any) => (d.lng < -60 && Math.abs(d.lat) > 10) || (dest.lng < -60 && Math.abs(dest.lat) > 10),
      description: 'Dramatic mountain peaks and Patagonian wilderness' }
  ];

  let identifiedLandmarks: string[] = [];
  let landmarkDescriptions: string[] = [];

  landmarkRoutes.forEach(route => {
    if (route.dep.includes(depRegion) && route.dest.includes(destRegion)) {
      if (!route.condition || route.condition(depCoords, destCoords)) {
        if (!views.includes('landmarks')) views.push('landmarks');
        score += route.score;
        identifiedLandmarks = identifiedLandmarks.concat(route.landmarks);
        landmarkDescriptions.push(route.description);
      }
    }
  });

  // Default landmarks for continental flights
  if (!views.includes('landmarks') && distance > 1000) {
    views.push('landmarks');
    score += 10;
  }

  // Adjust score based on flight characteristics
  if (flightDuration > 10) score += 10; // Long flights = more opportunities
  if (flight.aircraft?.includes('A380') || flight.aircraft?.includes('777')) score += 5; // Better windows
  
  // Penalty for very short flights
  if (distance < 500) score -= 15;
  
  // Remove duplicates and cap score
  const uniqueViews = Array.from(new Set(views));
  
  return {
    views: uniqueViews as any[],
    score: Math.max(20, Math.min(score, 100)),
    side,
    landmarks: identifiedLandmarks,
    landmarkDescriptions,
    flightDirection: bearing,
    estimatedDistance: Math.round(distance),
    isLongHaul,
    optimalViewSide: side,
    sunriseTime: sunriseWindow ? `${depHour.toString().padStart(2, '0')}:${depMinutes.toString().padStart(2, '0')}` : null,
    sunsetTime: sunsetWindow ? `${depHour >= 17 ? depHour : arrHour}:00` : null
  };
}
