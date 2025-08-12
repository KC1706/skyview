# Overview

SkyView Seat Selector is an intelligent web application that helps air travelers choose the best airplane seats for scenic views during their flight. The application analyzes real flight data from multiple sources, flight paths, sun positions, and timing to recommend optimal seating for experiences like sunrises, sunsets, and scenic landmarks. Built as a full-stack React application with a Node.js backend, it features real-time flight data integration, interactive visualizations including aircraft seat maps, and flight path displays with live sun position overlays.

## Latest Updates (August 12, 2025)
- **Real-Time Flight Data Integration**: Added comprehensive flight scraper service that fetches authentic flight information from travel platforms including MakeMyTrip and Kayak
- **Multi-Source Flight Search**: Implemented fallback system with API calls, web scraping, and realistic flight data generation
- **Enhanced Flight Display**: Added FlightSelector component showing real flight details (airline, aircraft type, pricing, duration, stops)
- **Live Data Indicators**: Added visual indicators when real flight data is successfully retrieved from authentic sources

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for build tooling
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query for server state management and data fetching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses and comprehensive error handling
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Development**: Hot reload with Vite middleware integration for seamless development experience

## Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe database operations
- **Schema**: Structured data models for flights, seat recommendations, and flight paths
- **Current Implementation**: Memory-based storage with prepared PostgreSQL schema for production deployment
- **Database**: Configured for Neon PostgreSQL (serverless) with connection pooling

## Key Features
- **Flight Path Analysis**: Calculates flight directions, sun positions, and optimal viewing times based on geographic coordinates
- **Seat Scoring System**: Algorithmic scoring (0-100) for seat recommendations based on view preferences and timing
- **Interactive Visualizations**: 
  - Aircraft seat map with color-coded recommendations
  - Flight path visualization with sun position overlay
  - Real-time timeline showing takeoff, sunrise/sunset, and landing times
- **View Preferences**: Support for multiple viewing preferences (sunrise, sunset, landmarks, ocean views)

## External Dependencies
- **Database**: Neon PostgreSQL serverless database with `@neondatabase/serverless` driver
- **UI Components**: Comprehensive Radix UI component library for accessible, unstyled components
- **Styling**: Tailwind CSS with custom aviation-themed color palette and responsive design
- **Maps/Images**: Unsplash integration for aerial photography and map visualizations
- **Flight Data Sources**: Multi-platform integration with web scraping capabilities
  - MakeMyTrip flight data scraping with Puppeteer
  - Kayak flight information extraction
  - Realistic flight data generation as fallback
  - Axios for API calls and Cheerio for HTML parsing
- **Web Scraping**: Puppeteer for headless browser automation with anti-detection measures
- **Development Tools**: Replit-specific plugins for development environment integration and error handling

## Real-Time Flight Data Integration
- **Flight Scraper Service**: Comprehensive service (`server/flight-scraper.ts`) that fetches authentic flight data
- **Multi-Source Strategy**: Primary API calls → MakeMyTrip scraping → Kayak scraping → Realistic fallback data
- **Data Structure**: Enhanced flight schema with real airline names, flight numbers, aircraft types, pricing, and routing information
- **User Experience**: FlightSelector component displays available flights with live booking information
- **Error Handling**: Graceful fallbacks ensure application works even when external sources are unavailable