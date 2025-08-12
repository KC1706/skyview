import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plane } from "lucide-react";

interface AircraftSeatMapProps {
  recommendations: any[];
}

export function AircraftSeatMap({ recommendations }: AircraftSeatMapProps) {
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);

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
    return "";
  };

  const generateSeatRow = (rowNumber: number) => {
    const seats = ['A', 'B', 'C', 'D', 'E', 'F'];
    return (
      <div key={rowNumber} className="flex items-center justify-center space-x-1 mb-2">
        <span className="w-6 text-xs text-slate-500 text-center">{rowNumber}</span>
        
        {/* Left side seats */}
        {seats.slice(0, 3).map(letter => {
          const seatNumber = `${rowNumber}${letter}`;
          return (
            <Button
              key={seatNumber}
              variant="ghost"
              size="sm"
              onClick={() => setSelectedSeat(seatNumber)}
              className={`seat w-8 h-8 p-0 ${getSeatColor(seatNumber)} ${getSeatRingColor(seatNumber)} rounded border-2 border-white shadow-sm cursor-pointer hover:scale-110 transition-transform`}
              title={`Seat ${seatNumber} - Score: ${seatScores.get(seatNumber) || 0}%`}
            />
          );
        })}
        
        {/* Aisle */}
        <div className="w-4"></div>
        
        {/* Right side seats */}
        {seats.slice(3).map(letter => {
          const seatNumber = `${rowNumber}${letter}`;
          return (
            <Button
              key={seatNumber}
              variant="ghost"
              size="sm"
              onClick={() => setSelectedSeat(seatNumber)}
              className={`seat w-8 h-8 p-0 ${getSeatColor(seatNumber)} ${getSeatRingColor(seatNumber)} rounded border-2 border-white shadow-sm cursor-pointer hover:scale-110 transition-transform`}
              title={`Seat ${seatNumber} - Score: ${seatScores.get(seatNumber) || 0}%`}
            />
          );
        })}
      </div>
    );
  };

  return (
    <Card className="bg-white rounded-3xl shadow-xl p-8">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-xl font-bold text-aviation-blue">Aircraft Seat Map</h4>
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
            {/* First Class (rows 1-3) */}
            <div className="mb-4">
              <p className="text-xs text-slate-500 text-center mb-2">First Class</p>
              {[1, 2, 3].map(row => generateSeatRow(row))}
            </div>
            
            {/* Business Class (rows 4-8) */}
            <div className="mb-4">
              <p className="text-xs text-slate-500 text-center mb-2">Business Class</p>
              {[4, 5, 6, 7, 8].map(row => generateSeatRow(row))}
            </div>
            
            {/* Economy Class (rows 9-30) */}
            <div className="mb-4">
              <p className="text-xs text-slate-500 text-center mb-2">Economy Class</p>
              {[9, 10, 11, 12, 13, 14, 15].map(row => generateSeatRow(row))}
              <div className="text-center text-xs text-slate-400 py-2">... rows 16-30 ...</div>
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
