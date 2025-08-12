import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plane, Sun, Mountain, MapPin, Cloud, Eye, Star, Map as MapIcon } from "lucide-react";
import { Suspense, lazy } from "react";

// Lazy load the map component to avoid SSR issues with Leaflet
const InteractiveFlightMap = lazy(() => import('./simple-flight-map'));

interface FlightPathVisualizationProps {
  flight: any;
  selectedFlight?: any;
  flightPath?: any;
}

export function FlightPathVisualization({ flight, selectedFlight, flightPath }: FlightPathVisualizationProps) {
  // Use selected flight if available, otherwise use the original flight
  const activeFlightData = selectedFlight || flight;
  
  // Merge flight data with path coordinates from flightPath
  const flightDataWithCoords = {
    ...activeFlightData,
    departureCoordinates: flightPath?.departureCoordinates,
    destinationCoordinates: flightPath?.destinationCoordinates,
    pathCoordinates: flightPath?.pathCoordinates,
    flightDirection: flightPath?.flightDirection,
    sunriseTime: flightPath?.sunriseTime,
    sunsetTime: flightPath?.sunsetTime,
  };
  
  if (!activeFlightData) return null;

  const departureTime = typeof activeFlightData.departureTime === 'string'
    ? new Date(activeFlightData.departureTime)
    : new Date(activeFlightData.departureTime);
  const arrivalTime = typeof activeFlightData.arrivalTime === 'string'
    ? new Date(activeFlightData.arrivalTime)
    : new Date(activeFlightData.arrivalTime);
  
  // Extract scenic view information from flight data
  const scenicViews = activeFlightData.scenicViews || activeFlightData.views || [];
  const landmarks = activeFlightData.landmarks || [];
  const landmarkDescriptions = activeFlightData.landmarkDescriptions || [];
  const flightDirection = activeFlightData.flightDirection || 0;
  const estimatedDistance = activeFlightData.estimatedDistance || 0;
  const optimalViewSide = activeFlightData.optimalViewSide || activeFlightData.side || 'both';
  const sunriseTime = activeFlightData.sunriseTime;
  const sunsetTime = activeFlightData.sunsetTime;

  // Calculate flight duration in minutes
  const flightDurationMs = arrivalTime.getTime() - departureTime.getTime();
  const flightDurationHours = Math.floor(flightDurationMs / (1000 * 60 * 60));
  const flightDurationMinutes = Math.floor((flightDurationMs % (1000 * 60 * 60)) / (1000 * 60));

  // Create timeline events based on actual flight data
  const timelineEvents = [];
  timelineEvents.push({ time: departureTime, label: "Takeoff", icon: Plane, color: "aviation-blue" });
  
  // Add sunrise if it occurs during flight
  if (sunriseTime && scenicViews.includes('sunrise')) {
    const sunriseDateTime = new Date(`${activeFlightData.flightDate || new Date().toISOString().split('T')[0]}T${sunriseTime}`);
    if (sunriseDateTime >= departureTime && sunriseDateTime <= arrivalTime) {
      timelineEvents.push({ time: sunriseDateTime, label: "Sunrise", icon: Sun, color: "sunrise-orange" });
    }
  }
  
  // Add sunset if it occurs during flight  
  if (sunsetTime && scenicViews.includes('sunset')) {
    const sunsetDateTime = new Date(`${activeFlightData.flightDate || new Date().toISOString().split('T')[0]}T${sunsetTime}`);
    if (sunsetDateTime >= departureTime && sunsetDateTime <= arrivalTime) {
      timelineEvents.push({ time: sunsetDateTime, label: "Sunset", icon: Sun, color: "sunset-pink" });
    }
  }
  
  // Add landmark viewing opportunities
  if (landmarks.length > 0) {
    const midFlightTime = new Date(departureTime.getTime() + (flightDurationMs / 2));
    timelineEvents.push({ time: midFlightTime, label: "Landmarks", icon: Mountain, color: "blue-600" });
  }
  
  timelineEvents.push({ time: arrivalTime, label: "Landing", icon: Plane, color: "aviation-blue" });
  timelineEvents.sort((a, b) => a.time.getTime() - b.time.getTime());

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-aviation-blue mb-4">Flight Path & Scenic Analysis</h3>
          <p className="text-lg text-slate-600">
            {activeFlightData.flightNumber} • {activeFlightData.departure} → {activeFlightData.destination}
          </p>
          <div className="flex items-center justify-center space-x-4 mt-4">
            {scenicViews.map((view: string, index: number) => (
              <Badge key={index} variant="secondary" className="capitalize">
                {view.replace('_', ' ')}
              </Badge>
            ))}
          </div>
        </div>

        <Card className="bg-gradient-to-br from-soft-sky to-blue-50 rounded-3xl p-8 shadow-xl">
          {/* Interactive Map Section */}
          <div className="mb-6">
            <div className="flex items-center mb-4">
              <MapIcon className="text-aviation-blue mr-2" size={24} />
              <h4 className="text-xl font-semibold text-slate-700">Interactive Flight Path & Scenic Views</h4>
            </div>
            <Suspense fallback={
              <div className="w-full h-96 bg-slate-100 rounded-2xl flex items-center justify-center">
                <div className="text-slate-500 flex items-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-aviation-blue mr-3"></div>
                  Loading interactive map...
                </div>
              </div>
            }>
              <InteractiveFlightMap flightData={flightDataWithCoords} />
            </Suspense>
          </div>

          {/* Flight Information */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 mb-6 shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Route Information */}
              <div className="text-center">
                <div className="flex items-center justify-center mb-3">
                  <Plane className="text-aviation-blue mr-2" size={20} />
                  <h5 className="font-semibold text-slate-700">Route Details</h5>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-sm text-slate-500">Departure</p>
                    <p className="font-bold text-aviation-blue">{activeFlightData.departure}</p>
                    <p className="text-sm text-slate-600">
                      {activeFlightData.departureTimeFormatted || departureTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                    </p>
                  </div>
                  <div className="py-2">
                    <p className="text-sm text-slate-600">{flightDurationHours}h {flightDurationMinutes}m flight</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Arrival</p>
                    <p className="font-bold text-aviation-blue">{activeFlightData.destination}</p>
                    <p className="text-sm text-slate-600">
                      {activeFlightData.arrivalTimeFormatted || arrivalTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Scenic Views */}
              <div className="text-center">
                <div className="flex items-center justify-center mb-3">
                  <Eye className="text-aviation-blue mr-2" size={20} />
                  <h5 className="font-semibold text-slate-700">Scenic Views</h5>
                </div>
                <div className="space-y-3">
                  {scenicViews.includes('sunrise') && (
                    <div className="flex items-center space-x-2">
                      <Sun className="text-sunrise-orange" size={16} />
                      <div className="text-left">
                        <p className="text-sm font-medium text-slate-700">Sunrise</p>
                        <p className="text-xs text-slate-600">{sunriseTime || 'Early morning'}</p>
                      </div>
                    </div>
                  )}
                  {scenicViews.includes('sunset') && (
                    <div className="flex items-center space-x-2">
                      <Sun className="text-sunset-pink" size={16} />
                      <div className="text-left">
                        <p className="text-sm font-medium text-slate-700">Sunset</p>
                        <p className="text-xs text-slate-600">{sunsetTime || 'Evening'}</p>
                      </div>
                    </div>
                  )}
                  {landmarks.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <Mountain className="text-blue-600" size={16} />
                      <div className="text-left">
                        <p className="text-sm font-medium text-slate-700">Landmarks</p>
                        <p className="text-xs text-slate-600">{landmarks.slice(0, 2).join(', ')}</p>
                      </div>
                    </div>
                  )}
                  {scenicViews.length === 0 && landmarks.length === 0 && (
                    <p className="text-sm text-slate-500">No special views on this route</p>
                  )}
                </div>
              </div>

              {/* Optimal Viewing Side */}
              <div className="text-center">
                <div className="flex items-center justify-center mb-3">
                  <Star className="text-aviation-blue mr-2" size={20} />
                  <h5 className="font-semibold text-slate-700">Best Seat</h5>
                </div>
                {optimalViewSide !== 'both' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-center space-x-2">
                      <Eye className="text-green-600" size={16} />
                      <p className="text-lg font-semibold text-green-600 capitalize">{optimalViewSide} Side</p>
                    </div>
                    <p className="text-sm text-slate-600">Choose seats on the {optimalViewSide} side for the best scenic views</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-lg font-semibold text-slate-600">Either Side</p>
                    <p className="text-sm text-slate-600">Great views available from both sides of the aircraft</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Timeline */}
          <Card className="bg-white rounded-2xl p-6">
            <h4 className="font-semibold text-slate-700 mb-4">Flight Timeline & Scenic Opportunities</h4>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-dashed border-slate-300"></div>
              </div>
              <div className="relative flex justify-between">
                {timelineEvents.map((event, index) => (
                  <div key={index} className={`bg-white border-2 rounded-full p-3 shadow-lg ${
                    event.color === 'sunrise-orange' ? 'border-orange-400' :
                    event.color === 'sunset-pink' ? 'border-pink-400' :
                    event.color === 'blue-600' ? 'border-blue-400' :
                    'border-aviation-blue'
                  }`}>
                    <event.icon className={`${
                      event.color === 'sunrise-orange' ? 'text-orange-500' :
                      event.color === 'sunset-pink' ? 'text-pink-500' :
                      event.color === 'blue-600' ? 'text-blue-600' :
                      'text-aviation-blue'
                    }`} size={20} />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between mt-4 text-sm">
              {timelineEvents.map((event, index) => (
                <div key={index} className="text-center max-w-20">
                  <p className="font-semibold text-aviation-blue">{event.label}</p>
                  <p className="text-slate-600">{event.time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Landscape & Scenic Details */}
          <Card className="bg-white rounded-2xl p-6 mt-6">
            <h4 className="font-semibold text-slate-700 mb-4 flex items-center">
              <Mountain className="text-blue-600 mr-2" size={20} />
              Landscapes & Scenic Views Along Your Flight Path
            </h4>
            
            {/* Scenic Landscapes */}
            <div className="mb-6">
              <h5 className="font-medium text-slate-600 mb-3 flex items-center">
                <Eye className="text-green-600 mr-2" size={16} />
                What You'll See From Your Window
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Generate landscape information based on flight route */}
                {(() => {
                  const landscapes = [];
                  
                  // Add landscapes based on scenic views
                  if (scenicViews.includes('sunrise')) {
                    landscapes.push({
                      name: "Golden Hour Landscape",
                      description: "Watch the sun rise over the horizon, casting golden light across the terrain below",
                      type: "sunrise",
                      icon: Sun,
                      color: "sunrise-orange"
                    });
                  }
                  
                  if (scenicViews.includes('sunset')) {
                    landscapes.push({
                      name: "Evening Sky Panorama", 
                      description: "Spectacular sunset views painting the sky in warm oranges and pinks",
                      type: "sunset",
                      icon: Sun,
                      color: "sunset-pink"
                    });
                  }
                  
                  if (scenicViews.includes('ocean') || landmarks.some((l: string) => l.toLowerCase().includes('coast') || l.toLowerCase().includes('ocean'))) {
                    landscapes.push({
                      name: "Coastal Waters",
                      description: "Crystal blue ocean waters meeting sandy coastlines and rocky shores",
                      type: "ocean",
                      icon: Cloud,
                      color: "sky-blue"
                    });
                  }
                  
                  if (landmarks.some((l: string) => l.toLowerCase().includes('mountain') || l.toLowerCase().includes('alps'))) {
                    landscapes.push({
                      name: "Mountain Ranges",
                      description: "Majestic snow-capped peaks, alpine valleys, and glacial formations",
                      type: "mountain",
                      icon: Mountain,
                      color: "blue-600"
                    });
                  }
                  
                  // Add general geographic landscapes based on route
                  if (activeFlightData.departure && activeFlightData.destination) {
                    const route = `${activeFlightData.departure}-${activeFlightData.destination}`.toLowerCase();
                    
                    if (route.includes('new york') || route.includes('chicago') || route.includes('boston')) {
                      landscapes.push({
                        name: "Urban Landscapes",
                        description: "Sprawling cityscapes with geometric patterns of streets and illuminated buildings",
                        type: "urban",
                        icon: MapPin,
                        color: "slate-600"
                      });
                    }
                    
                    if (route.includes('denver') || route.includes('salt lake') || route.includes('phoenix')) {
                      landscapes.push({
                        name: "Desert & Canyon Views",
                        description: "Dramatic desert formations, deep canyons, and unique rock formations",
                        type: "desert",
                        icon: Star,
                        color: "amber-600"
                      });
                    }
                    
                    landscapes.push({
                      name: "Agricultural Patchwork",
                      description: "Geometric patterns of farmland creating a beautiful patchwork quilt effect",
                      type: "farmland",
                      icon: Eye,
                      color: "green-600"
                    });
                  }
                  
                  // Ensure we have at least some landscapes
                  if (landscapes.length === 0) {
                    landscapes.push(
                      {
                        name: "Cloud Formations",
                        description: "Various cloud patterns and formations at different altitudes",
                        type: "clouds",
                        icon: Cloud,
                        color: "slate-500"
                      },
                      {
                        name: "Geographic Features",
                        description: "Rivers, forests, and varied topography creating natural patterns",
                        type: "nature",
                        icon: MapPin,
                        color: "green-600"
                      }
                    );
                  }
                  
                  return landscapes;
                })().map((landscape, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-lg border border-slate-200">
                    <landscape.icon className={`text-${landscape.color} mt-1`} size={20} />
                    <div>
                      <p className="font-medium text-slate-700">{landscape.name}</p>
                      <p className="text-sm text-slate-600 mt-1">{landscape.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Specific Landmarks */}
            {landmarks.length > 0 && (
              <div className="mb-4">
                <h5 className="font-medium text-slate-600 mb-3 flex items-center">
                  <MapPin className="text-blue-600 mr-2" size={16} />
                  Notable Landmarks
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {landmarks.slice(0, 4).map((landmark: string, index: number) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-slate-50 rounded-lg">
                      <MapPin className="text-blue-500 mt-0.5" size={16} />
                      <div>
                        <p className="font-medium text-slate-700">{landmark}</p>
                        {landmarkDescriptions[Math.floor(index / landmarks.length * landmarkDescriptions.length)] && (
                          <p className="text-sm text-slate-600 mt-1">
                            {landmarkDescriptions[Math.floor(index / landmarks.length * landmarkDescriptions.length)]}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Flight Statistics */}
            {estimatedDistance > 0 && (
              <div className="pt-4 border-t border-slate-200 text-center">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600">
                  <div>
                    <p className="font-medium text-slate-700">Flight Distance</p>
                    <p>{estimatedDistance.toLocaleString()} km</p>
                  </div>
                  {flightDirection && (
                    <div>
                      <p className="font-medium text-slate-700">Flight Direction</p>
                      <p>{Math.round(flightDirection)}° bearing</p>
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-slate-700">Optimal View</p>
                    <p className="capitalize">{optimalViewSide} side seat</p>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </Card>
      </div>
    </section>
  );
}
