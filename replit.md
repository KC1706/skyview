# Overview

SkyView Seat Selector is a web application that helps air travelers choose the best airplane seats for scenic views during their flight. The application analyzes flight paths, sun positions, and timing to recommend optimal seating for experiences like sunrises, sunsets, and scenic landmarks. Built as a full-stack React application with a Node.js backend, it features interactive visualizations including aircraft seat maps and flight path displays with real-time sun position overlays.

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
- **Development Tools**: Replit-specific plugins for development environment integration and error handling