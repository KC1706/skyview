import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const flights = pgTable("flights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  flightNumber: text("flight_number"),
  airline: text("airline"),
  departure: text("departure").notNull(),
  destination: text("destination").notNull(),
  departureTime: timestamp("departure_time").notNull(),
  arrivalTime: timestamp("arrival_time"),
  flightDate: timestamp("flight_date").notNull(),
  duration: text("duration"),
  price: text("price"),
  aircraft: text("aircraft"),
  stops: integer("stops"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const seatRecommendations = pgTable("seat_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  flightId: varchar("flight_id").references(() => flights.id),
  seatNumber: text("seat_number").notNull(),
  score: integer("score").notNull(), // 0-100
  reasons: text("reasons").array(),
  viewType: text("view_type").notNull(), // sunrise, sunset, landmarks, ocean
  optimalViewTime: timestamp("optimal_view_time"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const flightPaths = pgTable("flight_paths", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  flightId: varchar("flight_id").references(() => flights.id),
  departureCoordinates: text("departure_coordinates").notNull(), // "lat,lng"
  destinationCoordinates: text("destination_coordinates").notNull(), // "lat,lng"
  pathCoordinates: text("path_coordinates").array(), // array of "lat,lng"
  flightDirection: real("flight_direction"), // degrees
  sunriseTime: timestamp("sunrise_time"),
  sunsetTime: timestamp("sunset_time"),
  weatherConditions: text("weather_conditions"),
  visibility: text("visibility"),
  cloudCover: integer("cloud_cover"), // percentage
});

export const insertFlightSchema = createInsertSchema(flights).omit({
  id: true,
  createdAt: true,
});

export const insertSeatRecommendationSchema = createInsertSchema(seatRecommendations).omit({
  id: true,
  createdAt: true,
});

export const insertFlightPathSchema = createInsertSchema(flightPaths).omit({
  id: true,
});

export type InsertFlight = z.infer<typeof insertFlightSchema>;
export type Flight = typeof flights.$inferSelect;
export type InsertSeatRecommendation = z.infer<typeof insertSeatRecommendationSchema>;
export type SeatRecommendation = typeof seatRecommendations.$inferSelect;
export type InsertFlightPath = z.infer<typeof insertFlightPathSchema>;
export type FlightPath = typeof flightPaths.$inferSelect;

// Additional types for frontend
export const viewPreferences = z.enum(["sunrise", "sunset", "landmarks", "ocean"]);
export type ViewPreference = z.infer<typeof viewPreferences>;

export const flightSearchSchema = z.object({
  departure: z.string().min(1, "Departure city is required"),
  destination: z.string().min(1, "Destination city is required"),
  flightDate: z.string().min(1, "Flight date is required"),
  viewPreferences: z.array(viewPreferences).optional().default([])
});

export type FlightSearch = z.infer<typeof flightSearchSchema>;

// Enhanced flight with scenic view categorization
export interface FlightWithScenery extends Flight {
  scenicViews: ViewPreference[];
  bestViewingSide: 'left' | 'right' | 'both';
  scenicScore: number; // 0-100 overall scenic potential
}
