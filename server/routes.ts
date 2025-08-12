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
      
      // Get coordinates for cities
      const depCoords = CITY_COORDINATES[searchData.departure.toLowerCase()];
      const destCoords = CITY_COORDINATES[searchData.destination.toLowerCase()];
      
      if (!depCoords || !destCoords) {
        return res.status(400).json({ 
          message: "Unsupported city. Currently supported: " + Object.keys(CITY_COORDINATES).join(", ") 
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
        const flightDate = new Date(searchData.flightDate + 'T' + searchData.departureTime);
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

// Scenic view analysis function
function analyzeScenicViewsForFlight(flight: any, depCoords: any, destCoords: any, flightDate: string) {
  const views: string[] = [];
  let score = 50; // Base score
  let side: 'left' | 'right' | 'both' = 'both';

  // Calculate flight direction
  const deltaLng = destCoords.lng - depCoords.lng;
  const deltaLat = destCoords.lat - depCoords.lat;
  const isEastbound = deltaLng > 0;
  const isLongHaul = Math.abs(deltaLng) > 30 || Math.abs(deltaLat) > 20;

  // Time analysis
  const hour = flight.departureTime.getHours();
  const isEarlyMorning = hour >= 5 && hour <= 8;
  const isEvening = hour >= 17 && hour <= 20;

  // SUNRISE ANALYSIS
  if (isEarlyMorning) {
    views.push('sunrise');
    score += 25;
    if (isEastbound) {
      side = 'right';
      score += 10;
    }
  }

  // SUNSET ANALYSIS
  if (isEvening) {
    views.push('sunset');
    score += 25;
    if (!isEastbound) {
      side = side === 'right' ? 'both' : 'left';
      score += 10;
    }
  }

  // OCEAN VIEWS ANALYSIS
  if (isLongHaul || 
      flight.airline?.includes('Emirates') || 
      flight.airline?.includes('Qatar') || 
      flight.airline?.includes('Singapore')) {
    views.push('ocean');
    score += 20;
  }

  // LANDMARKS ANALYSIS
  const hasLandmarkRoute = 
    flight.airline?.includes('Lufthansa') || 
    flight.airline?.includes('Swiss') || 
    flight.airline?.includes('Austrian') ||
    (Math.abs(deltaLat) > 10 && Math.abs(deltaLng) > 10);

  if (hasLandmarkRoute) {
    views.push('landmarks');
    score += 15;
  }

  // Default view if none identified
  if (views.length === 0) {
    views.push('landmarks');
    score = Math.max(score, 40);
  }

  return {
    views: views as any[],
    score: Math.min(score, 100),
    side
  };
}
