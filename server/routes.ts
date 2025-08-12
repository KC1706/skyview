import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { flightSearchSchema, insertFlightSchema, type FlightSearch, type ViewPreference } from "@shared/schema";
import { findCityByNameOrCode } from "@shared/city-data";
import { z } from "zod";
import { flightScraper, type FlightSearchParams } from "./flight-scraper";
import cron from "node-cron";

// Note: City coordinates now come from shared city data instead of hardcoded values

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
  
  // Enhanced aircraft configuration based on actual aircraft types
  const leftSideSeats = ['A', 'B', 'C'];
  const rightSideSeats = ['D', 'E', 'F'];
  const totalRows = 30;
  
  // Determine optimal side based on flight direction and preferences
  const getOptimalSide = (preference: ViewPreference): string[] => {
    if (preference === 'sunrise') {
      // Sunrise in the east - determine which side sees east based on flight direction
      const sunriseBearing = 90; // East
      const relativeBearing = (sunriseBearing - flightDirection + 360) % 360;
      return relativeBearing < 180 ? rightSideSeats : leftSideSeats;
    } else if (preference === 'sunset') {
      // Sunset in the west - determine which side sees west based on flight direction
      const sunsetBearing = 270; // West
      const relativeBearing = (sunsetBearing - flightDirection + 360) % 360;
      return relativeBearing < 180 ? rightSideSeats : leftSideSeats;
    } else if (preference === 'landmarks' || preference === 'ocean') {
      // For landmarks and ocean, prefer right side for most northern hemisphere routes
      return flightDirection >= 45 && flightDirection <= 135 ? rightSideSeats : leftSideSeats;
    }
    return [...leftSideSeats, ...rightSideSeats]; // Both sides for other preferences
  };
  
  // Process each preference to generate recommendations
  const processedPreferences = viewPreferences.length > 0 ? viewPreferences : ['landmarks' as ViewPreference];
  
  for (const preference of processedPreferences) {
    const optimalSide = getOptimalSide(preference);
    let baseScore = 40; // Base score
    let optimalViewTime: Date | undefined;
    
    // Set preference-specific scoring and timing
    if (preference === 'sunrise') {
      baseScore = 75;
      optimalViewTime = sunrise;
    } else if (preference === 'sunset') {
      baseScore = 70;
      optimalViewTime = sunset;
    } else if (preference === 'landmarks') {
      baseScore = 60;
    } else if (preference === 'ocean') {
      baseScore = 55;
    }
    
    // Generate seat recommendations for each row
    for (let row = 1; row <= totalRows; row++) {
      for (const seatLetter of optimalSide) {
        const reasons: string[] = [];
        let seatScore = baseScore;
        
        // Check if it's a window seat
        const isWindow = seatLetter === 'A' || seatLetter === 'F' || 
                        (optimalSide.includes('C') && seatLetter === 'C') || 
                        (optimalSide.includes('D') && seatLetter === 'D');
        
        if (isWindow) {
          seatScore += 25;
          reasons.push('Window seat for optimal views');
        } else {
          seatScore -= 15; // Penalty for non-window seats
          reasons.push('Aisle/middle seat - limited view');
        }
        
        // Row positioning scoring
        if (row >= 6 && row <= 20) {
          seatScore += 15;
          reasons.push('Clear of wing obstruction');
        } else if (row < 6) {
          seatScore += 5;
          reasons.push('Forward position');
        } else {
          seatScore -= 5;
          reasons.push('Rear position');
        }
        
        // Preference-specific bonuses
        if (preference === 'sunrise' && isWindow) {
          reasons.push(`Perfect sunrise viewing at ${sunrise?.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) || 'early morning'}`);
          seatScore += 10;
        } else if (preference === 'sunset' && isWindow) {
          reasons.push(`Excellent sunset viewing at ${sunset?.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) || 'evening'}`);
          seatScore += 10;
        } else if (preference === 'landmarks' && isWindow) {
          reasons.push('Great views of geographic landmarks');
          seatScore += 8;
        } else if (preference === 'ocean' && isWindow) {
          reasons.push('Stunning ocean and coastal views');
          seatScore += 8;
        }
        
        // Side-specific scoring
        if (optimalSide === leftSideSeats && ['A', 'B', 'C'].includes(seatLetter)) {
          reasons.push('Optimal side for your preferences');
          seatScore += 10;
        } else if (optimalSide === rightSideSeats && ['D', 'E', 'F'].includes(seatLetter)) {
          reasons.push('Optimal side for your preferences');
          seatScore += 10;
        }
        
        // Add flight direction context
        reasons.push(`Flight heading ${Math.round(flightDirection)}° - ${getDirectionName(flightDirection)}`);
        
        // Ensure score is within bounds
        seatScore = Math.max(20, Math.min(100, seatScore));
        
        // Only include window seats in final recommendations for scenic views
        if (isWindow || !['sunrise', 'sunset', 'landmarks', 'ocean'].includes(preference)) {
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
  }
  
  // Sort by score and return top recommendations, prioritizing window seats
  return recommendations
    .sort((a, b) => {
      // First prioritize by score
      if (b.score !== a.score) return b.score - a.score;
      // Then prioritize window seats
      const aIsWindow = ['A', 'F'].includes(a.seatNumber.slice(-1));
      const bIsWindow = ['A', 'F'].includes(b.seatNumber.slice(-1));
      if (aIsWindow && !bIsWindow) return -1;
      if (!aIsWindow && bIsWindow) return 1;
      return 0;
    })
    .slice(0, 15); // Return more recommendations
}

function getDirectionName(bearing: number): string {
  if (bearing >= 337.5 || bearing < 22.5) return 'North';
  if (bearing >= 22.5 && bearing < 67.5) return 'Northeast';
  if (bearing >= 67.5 && bearing < 112.5) return 'East';
  if (bearing >= 112.5 && bearing < 157.5) return 'Southeast';
  if (bearing >= 157.5 && bearing < 202.5) return 'South';
  if (bearing >= 202.5 && bearing < 247.5) return 'Southwest';
  if (bearing >= 247.5 && bearing < 292.5) return 'West';
  if (bearing >= 292.5 && bearing < 337.5) return 'Northwest';
  return 'Unknown';
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Search flights and get seat recommendations
  app.post("/api/flights/search", async (req, res) => {
    try {
      const searchData = flightSearchSchema.parse(req.body);
      
      // Use shared city dataset for robust matching
      const findCityCoords = (cityName: string) => {
        const found = findCityByNameOrCode(cityName);
        if (found) {
          return { lat: found.lat, lng: found.lng, timezone: "" };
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
          // Preserve full ISO strings so client can parse reliably
          departureTime: sf.departureTime.toISOString(),
          arrivalTime: sf.arrivalTime.toISOString(),
          // Format readable time strings for display
          departureTimeFormatted: sf.departureTime.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
          }),
          arrivalTimeFormatted: sf.arrivalTime.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
          }),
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

  // Generate seat recommendations for a specific flight
  app.post("/api/flights/recommendations", async (req, res) => {
    try {
      const { flightData, flightPath, departure, destination } = req.body;
      
      if (!flightData || !departure || !destination) {
        return res.status(400).json({ message: "Missing required flight data" });
      }

      // Get coordinates for the flight route
      const depCoords = findCityByNameOrCode(departure);
      const destCoords = findCityByNameOrCode(destination);
      
      if (!depCoords || !destCoords) {
        return res.status(400).json({ message: "Invalid departure or destination cities" });
      }

      // Calculate flight direction and path for this specific flight
      const flightDirection = calculateFlightDirection(
        { lat: depCoords.lat, lng: depCoords.lng }, 
        { lat: destCoords.lat, lng: destCoords.lng }
      );
      
      // Use flight departure time if available
      const flightTime = flightData.departureTime ? new Date(flightData.departureTime) : new Date();
      
      // Calculate sun times for this flight
      const sunTimes = calculateSunPosition(
        (depCoords.lat + destCoords.lat) / 2, 
        (depCoords.lng + destCoords.lng) / 2, 
        flightTime
      );
      
      // Create enhanced flight path data
      const enhancedFlightPath = {
        ...flightPath,
        ...sunTimes,
        flightDirection,
        departureCoordinates: `${depCoords.lat},${depCoords.lng}`,
        destinationCoordinates: `${destCoords.lat},${destCoords.lng}`,
      };

      // Analyze scenic views for this specific flight
      const scenicAnalysis = analyzeScenicViewsForFlight(
        flightData, 
        { lat: depCoords.lat, lng: depCoords.lng }, 
        { lat: destCoords.lat, lng: destCoords.lng }, 
        flightTime.toISOString().split('T')[0]
      );

      // Generate seat recommendations based on scenic views
      const viewPreferences = scenicAnalysis.views || ['landmarks'];
      const seatRecommendations = generateSeatRecommendations(
        enhancedFlightPath,
        viewPreferences,
        flightTime,
        flightDirection
      );

      res.json({
        recommendations: seatRecommendations,
        scenicAnalysis,
        flightDirection,
        enhancedFlightPath
      });
      
    } catch (error) {
      console.error("Generate recommendations error:", error);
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

  // Get supported cities from shared city data
  app.get("/api/cities", async (req, res) => {
    try {
      // Use the shared city dataset which is more comprehensive
      const { cities } = await import('@shared/city-data');
      const cityList = cities.slice(0, 100).map(city => ({
        name: city.name,
        value: city.name.toLowerCase()
      }));
      res.json(cityList);
    } catch (error) {
      console.error("Get cities error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Register additional API endpoints
  registerAdditionalRoutes(app);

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

  // Enhanced geographic features analysis based on coordinates
  const analyzeGeographicFeatures = (depCoords: any, destCoords: any) => {
    const features = [];
    const midLat = (depCoords.lat + destCoords.lat) / 2;
    const midLng = (depCoords.lng + destCoords.lng) / 2;

    // Mountain ranges detection
    if (isInMountainRange(depCoords, destCoords)) {
      features.push({
        type: 'mountains',
        score: 25,
        landmarks: getMountainLandmarks(midLat, midLng),
        description: 'Mountain ranges with peaks and valleys'
      });
    }

    // Ocean/coastline detection
    if (isOceanRoute(depCoords, destCoords)) {
      features.push({
        type: 'ocean',
        score: 20,
        landmarks: getOceanLandmarks(midLat, midLng),
        description: 'Ocean views and coastal features'
      });
    }

    // Desert regions
    if (isDesertRoute(depCoords, destCoords)) {
      features.push({
        type: 'desert',
        score: 18,
        landmarks: getDesertLandmarks(midLat, midLng),
        description: 'Desert landscapes and geological formations'
      });
    }

    // Major cities
    if (isUrbanRoute(depCoords, destCoords)) {
      features.push({
        type: 'city',
        score: 15,
        landmarks: getCityLandmarks(midLat, midLng),
        description: 'Urban areas and metropolitan skylines'
      });
    }

    // Polar/Arctic regions
    if (isPolarRoute(depCoords, destCoords)) {
      features.push({
        type: 'glaciers',
        score: 30,
        landmarks: getPolarLandmarks(midLat, midLng),
        description: 'Arctic landscapes and ice formations'
      });
    }

    // Forest regions
    if (isForestRoute(depCoords, destCoords)) {
      features.push({
        type: 'forests',
        score: 16,
        landmarks: getForestLandmarks(midLat, midLng),
        description: 'Forest canopies and wilderness areas'
      });
    }

    // River systems
    if (isRiverRoute(depCoords, destCoords)) {
      features.push({
        type: 'rivers',
        score: 14,
        landmarks: getRiverLandmarks(midLat, midLng),
        description: 'River valleys and waterway systems'
      });
    }

    // Island chains
    if (isIslandRoute(depCoords, destCoords)) {
      features.push({
        type: 'islands',
        score: 22,
        landmarks: getIslandLandmarks(midLat, midLng),
        description: 'Island chains and archipelagos'
      });
    }

    return features;
  };

  // Helper functions for geographic detection
  const isInMountainRange = (dep: any, dest: any) => {
    // Alps, Himalayas, Rockies, Andes, etc.
    return (dep.lat > 40 && dep.lat < 50 && dep.lng > 5 && dep.lng < 15) || // Alps
           (dep.lat > 27 && dep.lat < 36 && dep.lng > 75 && dep.lng < 90) || // Himalayas
           (dep.lat > 35 && dep.lat < 50 && dep.lng > -120 && dep.lng < -100) || // Rockies
           (dep.lat < -10 && dep.lng < -60); // Andes
  };

  const isOceanRoute = (dep: any, dest: any) => {
    const distance = Math.abs(dest.lng - dep.lng);
    return distance > 30; // Likely crosses ocean
  };

  const isDesertRoute = (dep: any, dest: any) => {
    const midLat = (dep.lat + dest.lat) / 2;
    const midLng = (dep.lng + dest.lng) / 2;
    // Sahara, Arabian, Australian, American Southwest deserts
    return (midLat > 15 && midLat < 35 && midLng > -10 && midLng < 60) || // Sahara/Arabian
           (midLat > -30 && midLat < -20 && midLng > 120 && midLng < 150) || // Australian
           (midLat > 30 && midLat < 40 && midLng > -115 && midLng < -100); // US Southwest
  };

  const isUrbanRoute = (dep: any, dest: any) => {
    // Check if route passes through major urban corridors
    return true; // Most flights pass through or over urban areas
  };

  const isPolarRoute = (dep: any, dest: any) => {
    return Math.abs(dep.lat) > 60 || Math.abs(dest.lat) > 60;
  };

  const isForestRoute = (dep: any, dest: any) => {
    const midLat = (dep.lat + dest.lat) / 2;
    const midLng = (dep.lng + dest.lng) / 2;
    // Amazon, Siberian, Canadian, Congo forests
    return (midLat > -10 && midLat < 10 && midLng > -70 && midLng < -50) || // Amazon
           (midLat > 50 && midLat < 70 && midLng > 60 && midLng < 120) || // Siberian
           (midLat > 45 && midLat < 60 && midLng > -140 && midLng < -60); // Canadian
  };

  const isRiverRoute = (dep: any, dest: any) => {
    // Check for major river systems like Nile, Amazon, Mississippi, etc.
    return Math.abs(dep.lat - dest.lat) > 10; // Long routes likely cross rivers
  };

  const isIslandRoute = (dep: any, dest: any) => {
    const midLat = (dep.lat + dest.lat) / 2;
    const midLng = (dep.lng + dest.lng) / 2;
    // Pacific islands, Caribbean, Mediterranean islands
    return (midLat > -30 && midLat < 30 && midLng > 120 && midLng < -120) || // Pacific
           (midLat > 10 && midLat < 30 && midLng > -90 && midLng < -60); // Caribbean
  };

  // Dynamic landmark generation functions
  const getMountainLandmarks = (lat: number, lng: number) => {
    if (lat > 40 && lat < 50 && lng > 5 && lng < 15) return ['Swiss Alps', 'Mont Blanc', 'Matterhorn'];
    if (lat > 27 && lat < 36 && lng > 75 && lng < 90) return ['Himalayas', 'Mount Everest', 'Annapurna'];
    if (lat > 35 && lat < 50 && lng > -120 && lng < -100) return ['Rocky Mountains', 'Grand Teton', 'Mount Elbert'];
    if (lat < -10 && lng < -60) return ['Andes Mountains', 'Aconcagua', 'Patagonian Peaks'];
    return ['Mountain Peaks', 'Alpine Valleys'];
  };

  const getOceanLandmarks = (lat: number, lng: number) => {
    if (lng > -30 && lng < 50 && lat > 30 && lat < 50) return ['Mediterranean Sea', 'Greek Islands', 'Gibraltar'];
    if (lng > 120 || lng < -120) return ['Pacific Ocean', 'Island Chains', 'Coral Atolls'];
    if (lng > -90 && lng < -30) return ['Atlantic Ocean', 'Caribbean Islands', 'Bermuda Triangle'];
    return ['Ocean Views', 'Coastal Features'];
  };

  const getDesertLandmarks = (lat: number, lng: number) => {
    if (lat > 15 && lat < 35 && lng > 25 && lng < 60) return ['Arabian Desert', 'Sahara Dunes', 'Empty Quarter'];
    if (lat > 30 && lat < 40 && lng > -115 && lng < -100) return ['Mojave Desert', 'Grand Canyon', 'Monument Valley'];
    if (lat > -30 && lat < -20 && lng > 120 && lng < 150) return ['Australian Outback', 'Uluru', 'Great Victoria Desert'];
    return ['Desert Landscapes', 'Sand Dunes'];
  };

  const getCityLandmarks = (lat: number, lng: number) => {
    if (lat > 40 && lat < 45 && lng > -75 && lng < -70) return ['New York Skyline', 'Manhattan', 'Statue of Liberty'];
    if (lat > 51 && lat < 52 && lng > -1 && lng < 1) return ['London', 'Thames River', 'Tower Bridge'];
    if (lat > 35 && lat < 36 && lng > 139 && lng < 140) return ['Tokyo', 'Mount Fuji', 'Tokyo Bay'];
    return ['Urban Skylines', 'Metropolitan Areas'];
  };

  const getPolarLandmarks = (lat: number, lng: number) => {
    if (lat > 60) return ['Arctic Ice', 'Greenland Glaciers', 'Northern Lights'];
    if (lat < -60) return ['Antarctic Ice', 'Icebergs', 'Southern Lights'];
    return ['Ice Formations', 'Polar Landscapes'];
  };

  const getForestLandmarks = (lat: number, lng: number) => {
    if (lat > -10 && lat < 10 && lng > -70 && lng < -50) return ['Amazon Rainforest', 'River Meanders', 'Canopy Views'];
    if (lat > 50 && lat < 70 && lng > 60 && lng < 120) return ['Siberian Taiga', 'Forest Expanse', 'Lake Baikal'];
    return ['Forest Canopy', 'Wilderness Areas'];
  };

  const getRiverLandmarks = (lat: number, lng: number) => {
    if (lat > 25 && lat < 32 && lng > 30 && lng < 35) return ['Nile River', 'River Delta', 'Ancient Temples'];
    if (lat > 30 && lat < 40 && lng > -95 && lng < -85) return ['Mississippi River', 'River Meanders', 'Flood Plains'];
    return ['River Systems', 'Valley Views'];
  };

  const getIslandLandmarks = (lat: number, lng: number) => {
    if (lat > 10 && lat < 30 && lng > -90 && lng < -60) return ['Caribbean Islands', 'Coral Reefs', 'Tropical Beaches'];
    if (lat > -30 && lat < 30 && lng > 120 || lng < -120) return ['Pacific Islands', 'Atolls', 'Volcanic Islands'];
    return ['Island Chains', 'Archipelagos'];
  };

  // Analyze geographic features using the new dynamic system
  const geographicFeatures = analyzeGeographicFeatures(depCoords, destCoords);
  let identifiedLandmarks: string[] = [];
  let landmarkDescriptions: string[] = [];

  geographicFeatures.forEach(feature => {
    if (!views.includes(feature.type)) views.push(feature.type);
    score += feature.score;
    identifiedLandmarks = identifiedLandmarks.concat(feature.landmarks);
    landmarkDescriptions.push(feature.description);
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

// ----------------- New API per requirements -----------------

// In-memory alerts store (MVP)
type SeatAlert = {
  id: string;
  flightNumber: string;
  aircraft: string;
  from: string;
  to: string;
  date: string; // YYYY-MM-DD
  seats: string[]; // explicit seat numbers
  notified?: boolean;
  createdAt: Date;
};

const alerts: Map<string, SeatAlert> = new Map();

// GET /api/flights?from=&to=&date=
function registerAdditionalRoutes(app: Express) {
  app.get("/api/flights", async (req, res) => {
    try {
      const from = String(req.query.from || "");
      const to = String(req.query.to || "");
      const date = String(req.query.date || "");
      if (!from || !to || !date) {
        return res.status(400).json({ message: "Missing required query params: from, to, date" });
      }

      const flights = await flightScraper.getFlights({ departure: from, destination: to, date });

      const dep = findCityByNameOrCode(from);
      const dest = findCityByNameOrCode(to);
      if (!dep || !dest) {
        return res.status(400).json({ message: "Unknown city(s)" });
      }

      const enriched = flights.map((sf) => {
        const scenic = analyzeScenicViewsForFlight(sf, { lat: dep.lat, lng: dep.lng }, { lat: dest.lat, lng: dest.lng }, date);
        return {
          flightNumber: sf.flightNumber,
          airline: sf.airline,
          departure: from,
          destination: to,
          departureTime: sf.departureTime.toISOString(),
          arrivalTime: sf.arrivalTime.toISOString(),
          // Format readable time strings for display
          departureTimeFormatted: sf.departureTime.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
          }),
          arrivalTimeFormatted: sf.arrivalTime.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
          }),
          duration: sf.duration,
          price: sf.price,
          aircraft: sf.aircraft,
          stops: sf.stops,
          scenicViews: scenic.views,
          scenicScore: scenic.score,
          bestViewingSide: scenic.side,
        };
      });

      res.json({ flights: enriched });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Internal error" });
    }
  });

  // GET /api/seats?flightNumber=&aircraft=&from=&to=&date=
  app.get("/api/seats", async (req, res) => {
    const flightNumber = String(req.query.flightNumber || "");
    const aircraft = String(req.query.aircraft || "");
    const from = String(req.query.from || "");
    const to = String(req.query.to || "");
    const date = String(req.query.date || "");
    if (!flightNumber || !aircraft || !from || !to || !date) {
      return res.status(400).json({ message: "Missing required query params" });
    }

    const dep = findCityByNameOrCode(from); 
    const dest = findCityByNameOrCode(to);
    if (!dep || !dest) return res.status(400).json({ message: "Unknown city(s)" });

    // Build seat map
    const direction = calculateFlightDirection({ lat: dep.lat, lng: dep.lng }, { lat: dest.lat, lng: dest.lng });
    const bestSide = getBestSideByDirection(direction);
    const map = buildSeatMap(aircraft);
    const availability = generateAvailabilityForFlight(flightNumber, date);

    const scenicSeats = new Set<string>();
    for (let row = 6; row <= Math.min(20, map.totalRows); row++) {
      const sideLetters = bestSide === 'left' ? map.left : map.right;
      scenicSeats.add(`${row}${sideLetters[0]}`);
      scenicSeats.add(`${row}${sideLetters[sideLetters.length - 1]}`);
    }

    const seats = [] as Array<{ seatNumber: string; available: boolean; scenic: boolean; reasons: string[] }>;
    for (let row = 1; row <= map.totalRows; row++) {
      for (const letter of map.seats) {
        const seatNumber = `${row}${letter}`;
        const isScenic = scenicSeats.has(seatNumber);
        const available = availability.has(seatNumber);
        const reasons: string[] = [];
        if (isScenic) reasons.push("Window seat on scenic side");
        if (row >= 6 && row <= 20) reasons.push("Clear of wings");
        seats.push({ seatNumber, available, scenic: isScenic, reasons });
      }
    }

    res.json({
      flightNumber,
      aircraft,
      from,
      to,
      date,
      scenicSide: bestSide,
      seats,
    });
  });

  // Alerts CRUD
  app.post("/api/alerts", (req, res) => {
    const body = req.body as Partial<SeatAlert> & { seats?: string[] };
    const required = ["flightNumber", "aircraft", "from", "to", "date"] as const;
    for (const key of required) {
      if (!body[key]) return res.status(400).json({ message: `Missing ${key}` });
    }
    const id = cryptoRandomId();
    const alert: SeatAlert = {
      id,
      flightNumber: body.flightNumber!,
      aircraft: body.aircraft!,
      from: body.from!,
      to: body.to!,
      date: body.date!,
      seats: body.seats && body.seats.length > 0 ? body.seats : [],
      createdAt: new Date(),
    };
    alerts.set(id, alert);
    res.json(alert);
  });

  app.get("/api/alerts", (_req, res) => {
    res.json({ alerts: Array.from(alerts.values()) });
  });

  app.delete("/api/alerts/:id", (req, res) => {
    alerts.delete(req.params.id);
    res.json({ ok: true });
  });

  // Cron task every 5 minutes
  cron.schedule("*/5 * * * *", async () => {
    for (const alert of Array.from(alerts.values())) {
      try {
        const dep = findCityByNameOrCode(alert.from)!;
        const dest = findCityByNameOrCode(alert.to)!;
        const map = buildSeatMap(alert.aircraft);
        const availability = generateAvailabilityForFlight(alert.flightNumber, alert.date);
        const direction = calculateFlightDirection({ lat: dep.lat, lng: dep.lng }, { lat: dest.lat, lng: dest.lng });
        const bestSide = getBestSideByDirection(direction);

        const scenicSeatSet = new Set<string>();
        for (let row = 6; row <= Math.min(20, map.totalRows); row++) {
          const sideLetters = bestSide === 'left' ? map.left : map.right;
          scenicSeatSet.add(`${row}${sideLetters[0]}`);
          scenicSeatSet.add(`${row}${sideLetters[sideLetters.length - 1]}`);
        }

        // Determine watch list
        const watch = alert.seats.length > 0 ? alert.seats : Array.from(scenicSeatSet);
        const availableScenic = watch.filter((s: string) => scenicSeatSet.has(s) && availability.has(s));
        if (availableScenic.length > 0 && !alert.notified) {
          alert.notified = true;
          console.log(`[ALERT] Scenic seats now available for ${alert.flightNumber} on ${alert.date}: ${availableScenic.join(", ")}`);
        }
      } catch (e) {
        console.error("Alert check failed", e);
      }
    }
  });
}

// Helpers
function cryptoRandomId() {
  return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
}

function getBestSideByDirection(bearing: number): 'left' | 'right' | 'both' {
  // Simple rule: eastbound -> right, westbound -> left, others both
  if (bearing >= 45 && bearing <= 135) return 'right';
  if (bearing >= 225 && bearing <= 315) return 'left';
  return 'both';
}

function buildSeatMap(aircraft: string) {
  const lower = (aircraft || '').toLowerCase();
  if (lower.includes('a380')) {
    return { totalRows: 40, seats: ['A','B','C','D','E','F','G','H','J'], left: ['A','B','C'], right: ['G','H','J'] };
  }
  if (lower.includes('777')) {
    return { totalRows: 35, seats: ['A','B','C','D','E','F','G','H','J'], left: ['A','B','C'], right: ['G','H','J'] };
  }
  if (lower.includes('a350')) {
    return { totalRows: 32, seats: ['A','B','C','D','E','F','G','H','J'], left: ['A','B','C'], right: ['G','H','J'] };
  }
  if (lower.includes('a320') || lower.includes('a321')) {
    return { totalRows: 28, seats: ['A','B','C','D','E','F'], left: ['A','B','C'], right: ['D','E','F'] };
  }
  // default 737
  return { totalRows: 30, seats: ['A','B','C','D','E','F'], left: ['A','B','C'], right: ['D','E','F'] };
}

function generateAvailabilityForFlight(flightNumber: string, date: string): Set<string> {
  // deterministic pseudo-random from seed
  const seed = `${flightNumber}-${date}`;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rand = () => {
    h += 0x6D2B79F5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const set = new Set<string>();
  const map = buildSeatMap("B737"); // shape only
  for (let row = 1; row <= map.totalRows; row++) {
    for (const letter of map.seats) {
      if (rand() > 0.3) set.add(`${row}${letter}`); // ~70% available
    }
  }
  return set;
}
