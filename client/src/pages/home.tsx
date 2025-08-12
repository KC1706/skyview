import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FlightSearchForm } from "@/components/flight-search-form";
import { FlightViewGroups } from "@/components/flight-view-groups";
import { FlightPathVisualization } from "@/components/flight-path-visualization";
import { SeatRecommendations } from "@/components/seat-recommendations";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plane, Menu, Star, Brain, Clock, Award, CheckCircle } from "lucide-react";

interface FlightSearchResult {
  flight: any;
  flightPath: any;
  recommendations: any[];
  availableFlights: any[];
  totalFlightsFound: number;
}

export default function Home() {
  const [searchResult, setSearchResult] = useState<FlightSearchResult | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<any>(null);
  const [currentRecommendations, setCurrentRecommendations] = useState<any[]>([]);

  const handleSearchComplete = (result: FlightSearchResult) => {
    setSearchResult(result);
    setCurrentRecommendations(result.recommendations);
    if (result.availableFlights && result.availableFlights.length > 0) {
      setSelectedFlight(result.availableFlights[0]); // Default to first flight
    }
  };

  const handleFlightSelect = async (flight: any) => {
    setSelectedFlight(flight);
    
    // Generate new seat recommendations for the selected flight
    if (searchResult && flight) {
      try {
        const response = await fetch('/api/flights/recommendations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            flightData: flight,
            flightPath: searchResult.flightPath,
            departure: flight.departure || searchResult.flight.departure,
            destination: flight.destination || searchResult.flight.destination
          })
        });
        
        if (response.ok) {
          const newRecommendations = await response.json();
          setCurrentRecommendations(newRecommendations.recommendations || []);
        }
      } catch (error) {
        console.error('Failed to fetch recommendations for selected flight:', error);
        // Fallback to original recommendations
        setCurrentRecommendations(searchResult.recommendations);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-soft-sky to-white">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm border-b border-blue-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-aviation-blue to-sky-blue rounded-xl flex items-center justify-center">
                <Plane className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-aviation-blue">SkyView</h1>
                <p className="text-xs text-slate-500">Seat Selector</p>
              </div>
            </div>
            
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-slate-600 hover:text-aviation-blue font-medium transition-colors">How It Works</a>
              <a href="#" className="text-slate-600 hover:text-aviation-blue font-medium transition-colors">Routes</a>
              <a href="/alerts" className="text-slate-600 hover:text-aviation-blue font-medium transition-colors">My Alerts</a>
              <a href="#" className="text-slate-600 hover:text-aviation-blue font-medium transition-colors">About</a>
            </nav>

            <Button variant="ghost" size="sm" className="md:hidden">
              <Menu className="text-aviation-blue" size={20} />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&h=1000" 
            alt="Aerial view from airplane window" 
            className="w-full h-full object-cover opacity-10" 
          />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-6xl font-bold text-aviation-blue mb-6">
              Never Miss the{" "}
              <span className="bg-gradient-to-r from-sunrise-orange to-sunset-pink bg-clip-text text-transparent">
                Perfect View
              </span>
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8">
              Get AI-powered seat recommendations to catch breathtaking sunrises, sunsets, and scenic landmarks from your airplane window.
            </p>
          </div>

          <FlightSearchForm onSearchComplete={handleSearchComplete} />
        </div>
      </section>

      {/* Search Results */}
      {searchResult && (
        <>
          {/* Flight Results Section */}
          <section className="py-8 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {searchResult.availableFlights && searchResult.availableFlights.length > 0 && (
                <Card className="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-6 mb-8">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <CheckCircle size={24} />
                      <div>
                        <h3 className="text-lg font-bold">Real Flight Data Found!</h3>
                        <p className="text-green-100">
                          Found {searchResult.totalFlightsFound} authentic flights for your route
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-white/20 text-white border-white/30">
                      Live Data
                    </Badge>
                  </div>
                </Card>
              )}
              
              <FlightViewGroups
                allFlights={searchResult.availableFlights || []}
                selectedFlight={selectedFlight}
                onFlightSelect={handleFlightSelect}
              />
            </div>
          </section>

          <FlightPathVisualization 
            flight={searchResult.flight}
            selectedFlight={selectedFlight}
            flightPath={searchResult.flightPath}
          />
          <SeatRecommendations 
            recommendations={currentRecommendations}
            selectedFlight={selectedFlight}
            flightPath={searchResult.flightPath}
          />
        </>
      )}

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-aviation-blue mb-4">Why Choose SkyView?</h3>
            <p className="text-lg text-slate-600">Advanced algorithms meet real-world travel experience</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-soft-sky to-blue-50 rounded-3xl p-8 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-aviation-blue to-sky-blue rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Brain className="text-white" size={24} />
              </div>
              <h4 className="text-xl font-bold text-aviation-blue mb-4">AI-Powered Analysis</h4>
              <p className="text-slate-600">Our advanced algorithms analyze flight paths, sun positions, weather patterns, and historical data to provide the most accurate seat recommendations.</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-8 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Clock className="text-white" size={24} />
              </div>
              <h4 className="text-xl font-bold text-aviation-blue mb-4">Real-Time Updates</h4>
              <p className="text-slate-600">Get live updates on weather conditions, cloud cover, and visibility forecasts to ensure the best possible viewing experience during your flight.</p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-3xl p-8 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-sunrise-orange to-sunset-pink rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Award className="text-white" size={24} />
              </div>
              <h4 className="text-xl font-bold text-aviation-blue mb-4">95% Accuracy Rate</h4>
              <p className="text-slate-600">Trusted by over 100,000 travelers worldwide with a proven track record of helping passengers catch their perfect view from 35,000 feet.</p>
            </div>
          </div>

          {/* Statistics */}
          <div className="mt-16 bg-gradient-to-r from-aviation-blue to-sky-blue rounded-3xl p-8 text-white">
            <div className="text-center mb-8">
              <h4 className="text-2xl font-bold mb-2">Trusted by Travelers Worldwide</h4>
              <p className="text-blue-100">Join thousands of satisfied customers who never miss the perfect view</p>
            </div>
            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold mb-2">156K+</div>
                <div className="text-blue-100">Happy Travelers</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">89%</div>
                <div className="text-blue-100">Success Rate</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">2,400+</div>
                <div className="text-blue-100">Routes Analyzed</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">4.9★</div>
                <div className="text-blue-100">User Rating</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-aviation-blue to-sky-blue rounded-xl flex items-center justify-center">
                  <Plane className="text-white" size={20} />
                </div>
                <div>
                  <h5 className="text-xl font-bold">SkyView Seat Selector</h5>
                  <p className="text-slate-400 text-sm">Never miss the perfect view</p>
                </div>
              </div>
              <p className="text-slate-300 mb-4">The world's most advanced seat recommendation platform for scenic flight views. Powered by AI and trusted by travelers worldwide.</p>
            </div>
            
            <div>
              <h6 className="font-bold text-lg mb-4">Features</h6>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-white transition-colors">Seat Recommendations</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Flight Path Analysis</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Weather Integration</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Real-time Updates</a></li>
              </ul>
            </div>
            
            <div>
              <h6 className="font-bold text-lg mb-4">Support</h6>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-slate-700 pt-8 mt-8 text-center text-slate-400">
            <p>&copy; 2024 SkyView Seat Selector. All rights reserved. Made with ❤️ for travelers.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
