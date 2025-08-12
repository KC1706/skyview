import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plane, Bell, BellOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface AircraftSeatMapProps {
  recommendations: any[];
  selectedFlight?: any;
}

export function AircraftSeatMap({ recommendations, selectedFlight }: AircraftSeatMapProps) {
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [alertedSeats, setAlertedSeats] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  // Get aircraft type from selected flight
  const aircraftType = selectedFlight?.aircraft || 'Boeing 737-800';
  
  // Aircraft configurations
  const getAircraftConfig = (aircraft: string) => {
    if (aircraft.includes('A380')) {
      return { 
        name: 'Airbus A380',
        seatConfig: '3-4-3',
        totalRows: 40,
        seats: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'],
        classes: { first: 3, business: 8, premium: 12, economy: 40 }
      };
    } else if (aircraft.includes('777')) {
      return { 
        name: 'Boeing 777-300ER',
        seatConfig: '3-3-3',
        totalRows: 35,
        seats: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'],
        classes: { first: 2, business: 6, premium: 8, economy: 35 }
      };
    } else if (aircraft.includes('A350')) {
      return { 
        name: 'Airbus A350-900',
        seatConfig: '3-3-3',
        totalRows: 32,
        seats: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'],
        classes: { first: 2, business: 5, premium: 7, economy: 32 }
      };
    } else if (aircraft.includes('A320') || aircraft.includes('A321')) {
      return { 
        name: aircraft,
        seatConfig: '3-3',
        totalRows: 28,
        seats: ['A', 'B', 'C', 'D', 'E', 'F'],
        classes: { first: 2, business: 5, premium: 0, economy: 28 }
      };
    } else {
      // Default Boeing 737-800 configuration
      return { 
        name: 'Boeing 737-800',
        seatConfig: '3-3',
        totalRows: 30,
        seats: ['A', 'B', 'C', 'D', 'E', 'F'],
        classes: { first: 3, business: 6, premium: 0, economy: 30 }
      };
    }
  };

  const aircraftConfig = getAircraftConfig(aircraftType);

  // Create seat map with scores
  const seatScores = new Map();
  recommendations.forEach(rec => {
    seatScores.set(rec.seatNumber, rec.score);
  });

  const getSeatColor = (seatNumber: string): string => {
    const score = seatScores.get(seatNumber);
    if (!score) return "bg-slate-300";
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-400";
    return "bg-blue-400";
  };

  const getSeatRingColor = (seatNumber: string): string => {
    if (selectedSeat === seatNumber) return "ring-4 ring-aviation-blue";
    if (alertedSeats.has(seatNumber)) return "ring-4 ring-orange-400";
    return "";
  };

  const handleSetAlert = async (seatNumber: string) => {
    if (!selectedFlight) return;
    
    try {
      await apiRequest("POST", "/api/alerts", {
        flightNumber: selectedFlight.flightNumber,
        aircraft: selectedFlight.aircraft || "Boeing 737-800",
        from: selectedFlight.departure,
        to: selectedFlight.destination,
        date: selectedFlight.flightDate || new Date().toISOString().split('T')[0],
        seats: [seatNumber]
      });
      
      setAlertedSeats(prev => new Set(Array.from(prev).concat([seatNumber])));
      toast({
        title: "Alert Set!",
        description: `You'll be notified when seat ${seatNumber} becomes available.`,
      });
    } catch (error: any) {
      toast({
        title: "Alert Failed",
        description: error.message || "Could not set alert for this seat.",
        variant: "destructive",
      });
    }
  };

  const generateSeatRow = (rowNumber: number) => {
    const isWideBody = aircraftConfig.seats.length > 6;
    const leftSeats = isWideBody ? aircraftConfig.seats.slice(0, 3) : aircraftConfig.seats.slice(0, 3);
    const rightSeats = isWideBody ? 
      aircraftConfig.seats.slice(aircraftConfig.seats.length - 3) : 
      aircraftConfig.seats.slice(3);
    const middleSeats = isWideBody ? aircraftConfig.seats.slice(3, aircraftConfig.seats.length - 3) : [];

    return (
      <div key={rowNumber} className="flex items-center justify-center space-x-1 mb-2">
        <span className="w-6 text-xs text-slate-500 text-center">{rowNumber}</span>
        
        {/* Left side seats */}
        {leftSeats.map(letter => {
          const seatNumber = `${rowNumber}${letter}`;
          return (
            <div key={seatNumber} className="relative group">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSeat(seatNumber)}
                className={`seat w-8 h-8 p-0 ${getSeatColor(seatNumber)} ${getSeatRingColor(seatNumber)} rounded border-2 border-white shadow-sm cursor-pointer hover:scale-110 transition-transform`}
                title={`Seat ${seatNumber} - Score: ${seatScores.get(seatNumber) || 0}% - ${aircraftConfig.name}`}
              />
              {seatScores.get(seatNumber) && seatScores.get(seatNumber)! >= 60 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSetAlert(seatNumber);
                  }}
                  className={`absolute -top-1 -right-1 w-4 h-4 p-0 bg-orange-500 hover:bg-orange-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${alertedSeats.has(seatNumber) ? 'opacity-100' : ''}`}
                  title={alertedSeats.has(seatNumber) ? "Alert set" : "Set alert for this seat"}
                >
                  {alertedSeats.has(seatNumber) ? <BellOff size={8} /> : <Bell size={8} />}
                </Button>
              )}
            </div>
          );
        })}
        
        {/* Aisle */}
        <div className="w-4"></div>
        
        {/* Middle section for wide-body aircraft */}
        {middleSeats.length > 0 && (
          <>
            {middleSeats.map(letter => {
              const seatNumber = `${rowNumber}${letter}`;
              return (
                <div key={seatNumber} className="relative group">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedSeat(seatNumber)}
                    className={`seat w-8 h-8 p-0 ${getSeatColor(seatNumber)} ${getSeatRingColor(seatNumber)} rounded border-2 border-white shadow-sm cursor-pointer hover:scale-110 transition-transform`}
                    title={`Seat ${seatNumber} - Score: ${seatScores.get(seatNumber) || 0}% - ${aircraftConfig.name}`}
                  />
                  {seatScores.get(seatNumber) && seatScores.get(seatNumber)! >= 60 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSetAlert(seatNumber);
                      }}
                      className={`absolute -top-1 -right-1 w-4 h-4 p-0 bg-orange-500 hover:bg-orange-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${alertedSeats.has(seatNumber) ? 'opacity-100' : ''}`}
                      title={alertedSeats.has(seatNumber) ? "Alert set" : "Set alert for this seat"}
                    >
                      {alertedSeats.has(seatNumber) ? <BellOff size={8} /> : <Bell size={8} />}
                    </Button>
                  )}
                </div>
              );
            })}
            <div className="w-4"></div>
          </>
        )}
        
        {/* Right side seats */}
        {rightSeats.map(letter => {
          const seatNumber = `${rowNumber}${letter}`;
          return (
            <div key={seatNumber} className="relative group">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSeat(seatNumber)}
                className={`seat w-8 h-8 p-0 ${getSeatColor(seatNumber)} ${getSeatRingColor(seatNumber)} rounded border-2 border-white shadow-sm cursor-pointer hover:scale-110 transition-transform`}
                title={`Seat ${seatNumber} - Score: ${seatScores.get(seatNumber) || 0}% - ${aircraftConfig.name}`}
              />
              {seatScores.get(seatNumber) && seatScores.get(seatNumber)! >= 60 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSetAlert(seatNumber);
                  }}
                  className={`absolute -top-1 -right-1 w-4 h-4 p-0 bg-orange-500 hover:bg-orange-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${alertedSeats.has(seatNumber) ? 'opacity-100' : ''}`}
                  title={alertedSeats.has(seatNumber) ? "Alert set" : "Set alert for this seat"}
                >
                  {alertedSeats.has(seatNumber) ? <BellOff size={8} /> : <Bell size={8} />}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Card className="bg-white rounded-3xl shadow-xl p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h4 className="text-xl font-bold text-aviation-blue">Aircraft Seat Map</h4>
          <p className="text-sm text-slate-600">{aircraftConfig.name} • {aircraftConfig.seatConfig} Configuration</p>
        </div>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-slate-600">Optimal (80%+)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-400 rounded"></div>
            <span className="text-slate-600">Good (60%+)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-400 rounded"></div>
            <span className="text-slate-600">Fair</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-slate-300 rounded"></div>
            <span className="text-slate-600">Available</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
            <span className="text-slate-600">Alert Set</span>
          </div>
        </div>
      </div>

      {/* Aircraft Layout */}
      <div className="relative">
        <div className="bg-gradient-to-b from-slate-100 to-slate-200 rounded-3xl p-6 mx-8">
          {/* Cockpit */}
          <div className="bg-aviation-blue rounded-full h-8 mb-6 flex items-center justify-center">
            <Plane className="text-white" size={20} />
          </div>
          
          {/* Seat Grid */}
          <div className="space-y-1">
            {/* First Class */}
            {aircraftConfig.classes.first > 0 && (
              <div className="mb-4">
                <p className="text-xs text-slate-500 text-center mb-2">First Class</p>
                {Array.from({ length: aircraftConfig.classes.first }, (_, i) => i + 1).map(row => generateSeatRow(row))}
              </div>
            )}
            
            {/* Business Class */}
            {aircraftConfig.classes.business > 0 && (
              <div className="mb-4">
                <p className="text-xs text-slate-500 text-center mb-2">Business Class</p>
                {Array.from({ length: aircraftConfig.classes.business }, (_, i) => i + aircraftConfig.classes.first + 1).map(row => generateSeatRow(row))}
              </div>
            )}
            
            {/* Premium Economy */}
            {aircraftConfig.classes.premium > 0 && (
              <div className="mb-4">
                <p className="text-xs text-slate-500 text-center mb-2">Premium Economy</p>
                {Array.from({ length: aircraftConfig.classes.premium }, (_, i) => i + aircraftConfig.classes.first + aircraftConfig.classes.business + 1).map(row => generateSeatRow(row))}
              </div>
            )}
            
            {/* Economy Class - Show first 8 rows, then indicate more */}
            <div className="mb-4">
              <p className="text-xs text-slate-500 text-center mb-2">Economy Class</p>
              {Array.from({ length: Math.min(8, aircraftConfig.totalRows - aircraftConfig.classes.first - aircraftConfig.classes.business - aircraftConfig.classes.premium) }, (_, i) => 
                i + aircraftConfig.classes.first + aircraftConfig.classes.business + aircraftConfig.classes.premium + 1
              ).map(row => generateSeatRow(row))}
              
              {aircraftConfig.totalRows > (aircraftConfig.classes.first + aircraftConfig.classes.business + aircraftConfig.classes.premium + 8) && (
                <div className="text-center text-xs text-slate-400 py-2">
                  ... rows {aircraftConfig.classes.first + aircraftConfig.classes.business + aircraftConfig.classes.premium + 9}-{aircraftConfig.totalRows} ...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Wing Indicators */}
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2">
          <div className="bg-slate-400 text-white rounded-r-lg px-2 py-1 text-xs">
            Wing
          </div>
        </div>
        <div className="absolute right-0 top-1/2 transform -translate-y-1/2">
          <div className="bg-slate-400 text-white rounded-l-lg px-2 py-1 text-xs">
            Wing
          </div>
        </div>
      </div>

      {/* Selected Seat Info */}
      {selectedSeat && (
        <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-aviation-blue">Seat {selectedSeat} Selected</p>
              <p className="text-sm text-slate-600">
                Score: {seatScores.get(selectedSeat) || 0}% 
                {seatScores.get(selectedSeat) ? ' - Good choice!' : ' - Consider other options'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Aircraft: {aircraftConfig.name}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedSeat(null)}
            >
              Clear Selection
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}