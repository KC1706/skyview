import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plane, Clock, MapPin, Users, AlertCircle, Star } from "lucide-react";

interface Flight {
  flightNumber: string;
  airline: string;
  departureTime: string;
  arrivalTime: string;
  departureTimeFormatted?: string;
  arrivalTimeFormatted?: string;
  duration: string;
  price: string;
  aircraft: string;
  stops: number;
}

interface FlightSelectorProps {
  availableFlights: Flight[];
  selectedFlight?: Flight;
  onFlightSelect: (flight: Flight) => void;
}

export function FlightSelector({ availableFlights, selectedFlight, onFlightSelect }: FlightSelectorProps) {
  if (!availableFlights || availableFlights.length === 0) {
    return (
      <Card className="p-6 text-center">
        <AlertCircle className="mx-auto mb-4 text-slate-400" size={48} />
        <h3 className="text-lg font-semibold text-slate-600 mb-2">No flights found</h3>
        <p className="text-slate-500">Try searching for different cities or dates.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-aviation-blue">Available Flights</h3>
        <Badge variant="secondary">{availableFlights.length} flights found</Badge>
      </div>

      <div className="grid gap-4">
        {availableFlights.map((flight, index) => (
          <Card
            key={`${flight.flightNumber}-${index}`}
            className={`p-6 cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedFlight?.flightNumber === flight.flightNumber
                ? 'border-aviation-blue bg-blue-50 shadow-md'
                : 'border-slate-200 hover:border-sky-blue'
            }`}
            onClick={() => onFlightSelect(flight)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-aviation-blue to-sky-blue rounded-xl flex items-center justify-center">
                  <Plane className="text-white" size={20} />
                </div>
                
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="font-bold text-aviation-blue">{flight.flightNumber}</h4>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-600">{flight.airline}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-slate-500">
                    <Users size={14} />
                    <span>{flight.aircraft}</span>
                    {flight.stops === 0 ? (
                      <Badge variant="outline" className="text-green-600 border-green-200">Non-stop</Badge>
                    ) : (
                      <Badge variant="outline" className="text-orange-600 border-orange-200">
                        {flight.stops} stop{flight.stops > 1 ? 's' : ''}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-2xl font-bold text-aviation-blue mb-1">{flight.price}</div>
                <div className="text-sm text-slate-500">per person</div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <div className="text-lg font-semibold text-slate-800">
                    {flight.departureTimeFormatted || new Date(flight.departureTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </div>
                  <div className="text-xs text-slate-500">Departure</div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-px bg-slate-300"></div>
                  <div className="flex items-center space-x-1 text-xs text-slate-500">
                    <Clock size={12} />
                    <span>{flight.duration}</span>
                  </div>
                  <div className="w-4 h-px bg-slate-300"></div>
                </div>
                
                <div className="text-center">
                  <div className="text-lg font-semibold text-slate-800">
                    {flight.arrivalTimeFormatted || new Date(flight.arrivalTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </div>
                  <div className="text-xs text-slate-500">Arrival</div>
                </div>
              </div>

              <Button
                variant={selectedFlight?.flightNumber === flight.flightNumber ? "default" : "outline"}
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onFlightSelect(flight);
                }}
                className={selectedFlight?.flightNumber === flight.flightNumber ? "bg-aviation-blue" : ""}
              >
                {selectedFlight?.flightNumber === flight.flightNumber ? (
                  <>
                    <Star size={16} className="mr-2" />
                    Selected
                  </>
                ) : (
                  'Select Flight'
                )}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}