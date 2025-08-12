import { Card } from "@/components/ui/card";
import { formatTime } from "@/lib/flight-calculations";
import { Plane, Sun, Mountain, MapPin, Cloud } from "lucide-react";

interface FlightPathVisualizationProps {
  flight: any;
  flightPath: any;
}

export function FlightPathVisualization({ flight, flightPath }: FlightPathVisualizationProps) {
  const departureCoords = flightPath.departureCoordinates.split(',').map(Number);
  const destinationCoords = flightPath.destinationCoordinates.split(',').map(Number);
  
  const sunriseTime = new Date(flightPath.sunriseTime);
  const sunsetTime = new Date(flightPath.sunsetTime);
  const departureTime = new Date(flight.departureTime);
  const arrivalTime = new Date(flight.arrivalTime);

  const timelineEvents = [
    { time: departureTime, label: "Takeoff", icon: Plane, color: "aviation-blue" },
    { time: sunriseTime, label: "Sunrise", icon: Sun, color: "sunrise-orange" },
    { time: sunsetTime, label: "Sunset", icon: Sun, color: "sunset-pink" },
    { time: arrivalTime, label: "Landing", icon: Plane, color: "aviation-blue" }
  ].sort((a, b) => a.time.getTime() - b.time.getTime());

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-aviation-blue mb-4">Your Flight Path & Sun Position</h3>
          <p className="text-lg text-slate-600">Live visualization of your route with optimal viewing times</p>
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
                  <p className="font-bold text-aviation-blue">{flight.departure}</p>
                  <p className="text-xs text-slate-600">{formatTime(departureTime)}</p>
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <Plane className="text-aviation-blue" size={20} />
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500 mb-1">Arrival</p>
                  <p className="font-bold text-aviation-blue">{flight.destination}</p>
                  <p className="text-xs text-slate-600">{formatTime(arrivalTime)}</p>
                </div>
              </div>
            </div>

            {/* Sun Position Indicator */}
            <div className="absolute top-4 right-4 bg-gradient-to-r from-sunrise-orange to-yellow-400 text-white rounded-xl p-4 shadow-lg">
              <div className="text-center">
                <Sun className="mx-auto mb-2" size={24} />
                <p className="text-xs font-semibold">Sunrise Visible</p>
                <p className="text-sm">{formatTime(sunriseTime)}</p>
              </div>
            </div>

            {/* Side Indicators */}
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2">
              <div className="bg-sky-blue text-white rounded-full p-2 shadow-lg">
                <Sun size={16} />
              </div>
              <p className="text-xs text-slate-600 mt-1 text-center">Sunrise<br/>Side</p>
            </div>
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
              <div className="bg-slate-400 text-white rounded-full p-2 shadow-lg">
                <Cloud size={16} />
              </div>
              <p className="text-xs text-slate-600 mt-1 text-center">Opposite<br/>Side</p>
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
                  <div key={index} className="bg-white border-2 border-aviation-blue rounded-full p-3 shadow-lg">
                    <event.icon className="text-aviation-blue" size={20} />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between mt-4 text-sm">
              {timelineEvents.map((event, index) => (
                <div key={index} className="text-center">
                  <p className="font-semibold text-aviation-blue">{event.label}</p>
                  <p className="text-slate-600">{formatTime(event.time)}</p>
                </div>
              ))}
            </div>
          </Card>
        </Card>
      </div>
    </section>
  );
}
