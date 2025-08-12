import { type Flight, type InsertFlight, type SeatRecommendation, type InsertSeatRecommendation, type FlightPath, type InsertFlightPath } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Flight operations
  createFlight(flight: InsertFlight): Promise<Flight>;
  getFlight(id: string): Promise<Flight | undefined>;
  getFlightByRoute(departure: string, destination: string): Promise<Flight | undefined>;

  // Seat recommendation operations
  createSeatRecommendation(recommendation: InsertSeatRecommendation): Promise<SeatRecommendation>;
  getSeatRecommendationsByFlight(flightId: string): Promise<SeatRecommendation[]>;

  // Flight path operations
  createFlightPath(flightPath: InsertFlightPath): Promise<FlightPath>;
  getFlightPath(flightId: string): Promise<FlightPath | undefined>;
}

export class MemStorage implements IStorage {
  private flights: Map<string, Flight>;
  private seatRecommendations: Map<string, SeatRecommendation>;
  private flightPaths: Map<string, FlightPath>;

  constructor() {
    this.flights = new Map();
    this.seatRecommendations = new Map();
    this.flightPaths = new Map();
  }

  async createFlight(insertFlight: InsertFlight): Promise<Flight> {
    const id = randomUUID();
    const flight: Flight = { 
      ...insertFlight, 
      id,
      createdAt: new Date(),
      arrivalTime: insertFlight.arrivalTime || null,
      duration: insertFlight.duration || null,
      flightNumber: insertFlight.flightNumber || null,
      airline: insertFlight.airline || null,
      aircraft: insertFlight.aircraft || null,
      price: insertFlight.price || null,
      stops: insertFlight.stops || null
    };
    this.flights.set(id, flight);
    return flight;
  }

  async getFlight(id: string): Promise<Flight | undefined> {
    return this.flights.get(id);
  }

  async getFlightByRoute(departure: string, destination: string): Promise<Flight | undefined> {
    return Array.from(this.flights.values()).find(
      (flight) => flight.departure.toLowerCase() === departure.toLowerCase() && 
                  flight.destination.toLowerCase() === destination.toLowerCase()
    );
  }

  async createSeatRecommendation(insertRecommendation: InsertSeatRecommendation): Promise<SeatRecommendation> {
    const id = randomUUID();
    const recommendation: SeatRecommendation = { 
      ...insertRecommendation, 
      id,
      createdAt: new Date(),
      flightId: insertRecommendation.flightId || null,
      reasons: insertRecommendation.reasons || null,
      optimalViewTime: insertRecommendation.optimalViewTime || null
    };
    this.seatRecommendations.set(id, recommendation);
    return recommendation;
  }

  async getSeatRecommendationsByFlight(flightId: string): Promise<SeatRecommendation[]> {
    return Array.from(this.seatRecommendations.values()).filter(
      (rec) => rec.flightId === flightId
    );
  }

  async createFlightPath(insertFlightPath: InsertFlightPath): Promise<FlightPath> {
    const id = randomUUID();
    const flightPath: FlightPath = { 
      ...insertFlightPath, 
      id,
      flightId: insertFlightPath.flightId || null,
      pathCoordinates: insertFlightPath.pathCoordinates || null,
      flightDirection: insertFlightPath.flightDirection || null,
      sunriseTime: insertFlightPath.sunriseTime || null,
      sunsetTime: insertFlightPath.sunsetTime || null,
      weatherConditions: insertFlightPath.weatherConditions || null,
      visibility: insertFlightPath.visibility || null,
      cloudCover: insertFlightPath.cloudCover || null
    };
    this.flightPaths.set(id, flightPath);
    return flightPath;
  }

  async getFlightPath(flightId: string): Promise<FlightPath | undefined> {
    return Array.from(this.flightPaths.values()).find(
      (path) => path.flightId === flightId
    );
  }
}

export const storage = new MemStorage();
