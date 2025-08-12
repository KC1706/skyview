import { Card } from "@/components/ui/card";
import { AircraftSeatMap } from "./aircraft-seat-map";
import { Star, Sun, Mountain, Eye, Cloud } from "lucide-react";

interface SeatRecommendationsProps {
  recommendations: any[];
  selectedFlight?: any;
  flightPath: any;
}

export function SeatRecommendations({ recommendations, selectedFlight, flightPath }: SeatRecommendationsProps) {
  // Get the best recommendation
  const bestRecommendation = recommendations[0];
  
  // Get alternative recommendations (excluding the best one)
  const alternatives = recommendations.slice(1, 4);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-blue-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return "bg-green-50 border-green-200";
    if (score >= 60) return "bg-yellow-50 border-yellow-200";
    return "bg-blue-50 border-blue-200";
  };

  return (
    <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-aviation-blue mb-4">Recommended Seats for Your Journey</h3>
          <p className="text-lg text-slate-600">Based on your preferences and flight path analysis</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Seat Map Visualization */}
          <div className="lg:col-span-2">
            <AircraftSeatMap recommendations={recommendations} selectedFlight={selectedFlight} />
          </div>

          {/* Recommendations Panel */}
          <div className="space-y-6">
            {/* Top Recommendation */}
            {bestRecommendation && (
              <Card className="bg-gradient-to-br from-green-500 to-green-600 rounded-3xl p-6 text-white shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xl font-bold">Best Choice</h4>
                  <div className="bg-white/20 rounded-full p-2">
                    <Star size={20} />
                  </div>
                </div>
                <div className="text-center mb-4">
                  <div className="text-3xl font-bold mb-1">Seat {bestRecommendation.seatNumber}</div>
                  <p className="text-green-100">Window Seat, Optimal View</p>
                </div>
                <div className="space-y-3">
                  {bestRecommendation.reasons?.map((reason: string, index: number) => (
                    <div key={index} className="flex items-center space-x-3">
                      {getReasonIcon({ reason })}
                      <span className="text-sm">{reason}</span>
                    </div>
                  ))}
                  <div className="flex items-center space-x-3">
                    <Eye className="text-green-200" size={16} />
                    <span className="text-sm">{bestRecommendation.score}% view satisfaction</span>
                  </div>
                </div>
              </Card>
            )}

            {/* Alternative Options */}
            <Card className="bg-white rounded-3xl shadow-xl p-6">
              <h4 className="text-lg font-bold text-aviation-blue mb-4">Alternative Options</h4>
              <div className="space-y-4">
                {alternatives.map((alt, index) => (
                  <div key={index} className={`flex items-center justify-between p-4 rounded-xl border ${getScoreBgColor(alt.score)}`}>
                    <div>
                      <p className="font-semibold text-aviation-blue">Seat {alt.seatNumber}</p>
                      <p className="text-sm text-slate-600">{alt.viewType} view</p>
                    </div>
                    <div className={getScoreColor(alt.score)}>
                      <Star size={16} className="inline mr-1" />
                      <span className="text-sm">{alt.score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Weather & Visibility Info */}
            <Card className="bg-white rounded-3xl shadow-xl p-6">
              <h4 className="text-lg font-bold text-aviation-blue mb-4">
                <Cloud className="inline mr-2" size={20} />
                Conditions
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Weather</span>
                  <div className="flex items-center space-x-2">
                    <Sun className="text-yellow-500" size={16} />
                    <span className="text-sm font-medium">{flightPath.weatherConditions}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Visibility</span>
                  <span className="text-sm font-medium text-green-600">{flightPath.visibility}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Cloud Cover</span>
                  <span className="text-sm font-medium">{flightPath.cloudCover}%</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

function getReasonIcon({ reason }: { reason: string }) {
  if (reason.toLowerCase().includes('sunrise')) {
    return <Sun className="text-yellow-300" size={16} />;
  }
  if (reason.toLowerCase().includes('sunset')) {
    return <Sun className="text-orange-300" size={16} />;
  }
  if (reason.toLowerCase().includes('mountain') || reason.toLowerCase().includes('landmark')) {
    return <Mountain className="text-blue-200" size={16} />;
  }
  if (reason.toLowerCase().includes('window')) {
    return <Eye className="text-green-200" size={16} />;
  }
  return <Star className="text-white" size={16} />;
}
