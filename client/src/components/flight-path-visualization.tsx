import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plane, Sun, Mountain, MapPin, Cloud, Eye, Star } from "lucide-react";

interface FlightPathVisualizationProps {
  flight: any;
  selectedFlight?: any;
}

export function FlightPathVisualization({ flight, selectedFlight }: FlightPathVisualizationProps) {
  // Use selected flight if available, otherwise use the original flight
  const activeFlightData = selectedFlight || flight;
  
  if (!activeFlightData) return null;

  const departureTime = new Date(activeFlightData.departureTime);
  const arrivalTime = new Date(activeFlightData.arrivalTime);
  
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
          <div className="relative h-96 bg-slate-100 rounded-2xl overflow-hidden mb-6">
            <img 
              src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&h=1000" 
              alt="Aerial map view with flight path" 
              className="w-full h-full object-cover" 
            />
            
            {/* Flight Path Overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-full max-w-4xl h-2">
                <div className="absolute inset-0 bg-gradient-to-r from-aviation-blue via-sky-blue to-aviation-blue rounded-full"></div>
                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-2">
                  <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-lg"></div>
                </div>
                <div className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-2">
                  <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg"></div>
                </div>
                <div className="absolute left-1/3 top-1/2 transform -translate-y-1/2">
                  <div className="w-6 h-6 bg-sunrise-orange rounded-full border-2 border-white shadow-lg animate-pulse flex items-center justify-center">
                    <Sun className="text-white" size={12} />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Route Information */}
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg">
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <p className="text-xs text-slate-500 mb-1">Departure</p>
                  <p className="font-bold text-aviation-blue">{activeFlightData.departure}</p>
                  <p className="text-xs text-slate-600">{departureTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <Plane className="text-aviation-blue mx-auto mb-1" size={20} />
                    <p className="text-xs text-slate-600">{flightDurationHours}h {flightDurationMinutes}m</p>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500 mb-1">Arrival</p>
                  <p className="font-bold text-aviation-blue">{activeFlightData.destination}</p>
                  <p className="text-xs text-slate-600">{arrivalTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            </div>

            {/* Scenic Information */}
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-lg max-w-xs">
              <div className="text-center">
                {scenicViews.includes('sunrise') && (
                  <div className="mb-2">
                    <Sun className="text-sunrise-orange mx-auto mb-1" size={20} />
                    <p className="text-xs font-semibold text-slate-700">Sunrise View</p>
                    <p className="text-xs text-slate-600">{sunriseTime || 'Early morning'}</p>
                  </div>
                )}
                {scenicViews.includes('sunset') && (
                  <div className="mb-2">
                    <Sun className="text-sunset-pink mx-auto mb-1" size={20} />
                    <p className="text-xs font-semibold text-slate-700">Sunset View</p>
                    <p className="text-xs text-slate-600">{sunsetTime || 'Evening'}</p>
                  </div>
                )}
                {landmarks.length > 0 && (
                  <div className="mb-2">
                    <Mountain className="text-blue-600 mx-auto mb-1" size={20} />
                    <p className="text-xs font-semibold text-slate-700">Landmarks</p>
                    <p className="text-xs text-slate-600">{landmarks.slice(0, 2).join(', ')}</p>
                  </div>
                )}
                {optimalViewSide !== 'both' && (
                  <div className="mt-2 pt-2 border-t border-slate-200">
                    <p className="text-xs text-slate-600">Best view: {optimalViewSide} side</p>
                  </div>
                )}
              </div>
            </div>

            {/* Side Indicators */}
            {optimalViewSide !== 'both' && (
              <>
                <div className={`absolute left-2 top-1/2 transform -translate-y-1/2 ${optimalViewSide === 'left' ? 'opacity-100' : 'opacity-30'}`}>
                  <div className="bg-green-500 text-white rounded-full p-2 shadow-lg">
                    <Eye size={16} />
                  </div>
                  <p className="text-xs text-slate-600 mt-1 text-center">Left<br/>Side</p>
                </div>
                <div className={`absolute right-2 top-1/2 transform -translate-y-1/2 ${optimalViewSide === 'right' ? 'opacity-100' : 'opacity-30'}`}>
                  <div className="bg-green-500 text-white rounded-full p-2 shadow-lg">
                    <Eye size={16} />
                  </div>
                  <p className="text-xs text-slate-600 mt-1 text-center">Right<br/>Side</p>
                </div>
              </>
            )}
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
                  <p className="text-slate-600">{event.time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Landmark Details */}
          {landmarks.length > 0 && (
            <Card className="bg-white rounded-2xl p-6 mt-6">
              <h4 className="font-semibold text-slate-700 mb-4 flex items-center">
                <Mountain className="text-blue-600 mr-2" size={20} />
                Landmarks You'll See
              </h4>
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
              {estimatedDistance > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200 text-center">
                  <p className="text-sm text-slate-600">
                    Flight Distance: <span className="font-medium">{estimatedDistance.toLocaleString()} km</span>
                    {flightDirection && (
                      <span className="ml-4">
                        Direction: <span className="font-medium">{Math.round(flightDirection)}°</span>
                      </span>
                    )}
                  </p>
                </div>
              )}
            </Card>
          )}
        </Card>
      </div>
    </section>
  );
}
