import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FlightSelector } from "@/components/flight-selector";
import { Sun, Sunset, Mountain, Waves, Filter, Star, TreePine, Building, MapPin, Snowflake, Globe } from "lucide-react";
import { ViewPreference } from "@shared/schema";

interface FlightGroup {
  viewType: ViewPreference | 'all';
  flights: any[];
  scenicScore: number;
  description: string;
}

interface FlightViewGroupsProps {
  allFlights: any[];
  selectedFlight?: any;
  onFlightSelect: (flight: any) => void;
  onViewFilterSelect?: (viewType: ViewPreference | 'all') => void;
}

export function FlightViewGroups({ 
  allFlights, 
  selectedFlight, 
  onFlightSelect,
  onViewFilterSelect
}: FlightViewGroupsProps) {
  const [selectedViewFilter, setSelectedViewFilter] = useState<ViewPreference | 'all'>('all');

  // Group flights by their scenic views using real data from backend
  const groupFlightsByScenery = (): FlightGroup[] => {
    if (!allFlights || allFlights.length === 0) return [];

    // Use real scenic data from backend analysis
    const flightsWithScenery = allFlights.map(flight => ({
      ...flight,
      // Use backend-provided scenic views and scores
      scenicViews: flight.scenicViews || [],
      scenicScore: flight.scenicScore || 0
    }));

    const groups: FlightGroup[] = [
      {
        viewType: 'all',
        flights: flightsWithScenery,
        scenicScore: flightsWithScenery.length > 0 
          ? Math.round(flightsWithScenery.reduce((acc, f) => acc + (f.scenicScore || 0), 0) / flightsWithScenery.length)
          : 0,
        description: `All ${flightsWithScenery.length} available flights for your selected route`
      }
    ];

    // Get all unique view types from the flights
    const allViewTypes = new Set<string>();
    flightsWithScenery.forEach(flight => {
      if (flight.scenicViews && Array.isArray(flight.scenicViews)) {
        flight.scenicViews.forEach((view: string) => allViewTypes.add(view));
      }
    });

    // Create groups for each unique view type found in the data
    Array.from(allViewTypes).forEach(viewType => {
      const viewFlights = flightsWithScenery.filter(flight => 
        flight.scenicViews && flight.scenicViews.includes(viewType)
      );

      if (viewFlights.length > 0) {
        groups.push({
          viewType: viewType as ViewPreference,
          flights: viewFlights,
          scenicScore: Math.round(viewFlights.reduce((acc, f) => acc + (f.scenicScore || 0), 0) / viewFlights.length),
          description: getViewDescription(viewType as ViewPreference)
        });
      }
    });

    return groups;
  };



  const getViewDescription = (viewType: ViewPreference | string): string => {
    switch (viewType) {
      case 'sunrise':
        return 'Early morning flights with golden hour illumination of landscapes below';
      case 'sunset':
        return 'Evening departures featuring dramatic sky colors and horizon views';
      case 'landmarks':
        return 'Routes passing over famous geographic features and historic sites';
      case 'ocean':
        return 'Transoceanic flights with endless water views and coastal scenery';
      case 'mountains':
        return 'Flights over mountain ranges with snow-capped peaks and alpine valleys';
      case 'desert':
        return 'Routes across vast desert landscapes with unique geological formations';
      case 'city':
        return 'Urban flights showcasing sprawling cityscapes and metropolitan areas';
      case 'coastline':
        return 'Coastal routes featuring beaches, cliffs, and shoreline formations';
      case 'islands':
        return 'Island-hopping routes with tropical atolls and coral reefs';
      case 'glaciers':
        return 'Arctic and Antarctic routes featuring ice formations and polar landscapes';
      case 'forests':
        return 'Flights over vast forest canopies and wilderness areas';
      case 'rivers':
        return 'Routes following major river systems and their scenic valleys';
      default:
        return `Flights offering ${viewType} viewing opportunities`;
    }
  };

  const getViewIcon = (viewType: ViewPreference | 'all' | string) => {
    switch (viewType) {
      case 'sunrise':
        return <Sun className="text-orange-500" size={20} />;
      case 'sunset':
        return <Sunset className="text-pink-500" size={20} />;
      case 'landmarks':
        return <Mountain className="text-blue-500" size={20} />;
      case 'ocean':
        return <Waves className="text-cyan-500" size={20} />;
      case 'mountains':
        return <Mountain className="text-gray-600" size={20} />;
      case 'desert':
        return <Sun className="text-yellow-600" size={20} />;
      case 'city':
        return <Building className="text-slate-700" size={20} />;
      case 'coastline':
        return <Waves className="text-blue-400" size={20} />;
      case 'islands':
        return <Globe className="text-green-500" size={20} />;
      case 'glaciers':
        return <Snowflake className="text-blue-200" size={20} />;
      case 'forests':
        return <TreePine className="text-green-600" size={20} />;
      case 'rivers':
        return <Waves className="text-blue-600" size={20} />;
      default:
        return <Filter className="text-slate-500" size={20} />;
    }
  };

  const flightGroups = groupFlightsByScenery();
  const selectedGroup = flightGroups.find(group => group.viewType === selectedViewFilter) || flightGroups[0];

  const handleViewFilterChange = (viewType: ViewPreference | 'all') => {
    setSelectedViewFilter(viewType);
    onViewFilterSelect?.(viewType);
  };

  if (flightGroups.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* View Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {flightGroups.map((group) => (
          <Button
            key={group.viewType}
            variant={selectedViewFilter === group.viewType ? "default" : "outline"}
            onClick={() => handleViewFilterChange(group.viewType)}
            className={`flex items-center space-x-2 ${
              selectedViewFilter === group.viewType
                ? 'bg-aviation-blue text-white'
                : 'border-slate-200 hover:border-aviation-blue'
            }`}
          >
            {getViewIcon(group.viewType)}
            <span className="capitalize">
              {group.viewType === 'all' ? 'All Flights' : group.viewType}
            </span>
            <Badge variant="secondary" className="ml-2">
              {group.flights.length}
            </Badge>
          </Button>
        ))}
      </div>

      {/* Selected Group Description */}
      <Card className="bg-gradient-to-r from-slate-50 to-blue-50 p-6 border-l-4 border-aviation-blue">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            {getViewIcon(selectedGroup.viewType)}
            <div>
              <h3 className="text-lg font-bold text-slate-800 capitalize">
                {selectedGroup.viewType === 'all' ? 'All Available Flights' : `${selectedGroup.viewType} Views`}
              </h3>
              <p className="text-slate-600 mt-1">
                {selectedGroup.description}
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center space-x-1">
              <Star className="text-amber-500" size={16} />
              <span className="font-bold text-slate-800">
                {selectedGroup.scenicScore}/100
              </span>
            </div>
            <div className="text-xs text-slate-500">
              Scenic Score
            </div>
          </div>
        </div>
      </Card>

      {/* Flight List for Selected View */}
      <FlightSelector
        availableFlights={selectedGroup.flights}
        selectedFlight={selectedFlight}
        onFlightSelect={onFlightSelect}
      />
    </div>
  );
}