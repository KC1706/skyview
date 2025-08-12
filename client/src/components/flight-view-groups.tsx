import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FlightSelector } from "@/components/flight-selector";
import { Sun, Sunset, Mountain, Waves, Filter, Star } from "lucide-react";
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

  // Group flights by their scenic views (simulated for now)
  const groupFlightsByScenery = (): FlightGroup[] => {
    if (!allFlights || allFlights.length === 0) return [];

    // Mock scenic analysis - in real implementation, this would come from backend
    const groupedFlights = allFlights.map(flight => ({
      ...flight,
      scenicViews: generateMockScenicViews(flight),
      scenicScore: Math.floor(Math.random() * 40) + 60 // 60-100 range
    }));

    const groups: FlightGroup[] = [
      {
        viewType: 'all',
        flights: groupedFlights,
        scenicScore: Math.round(groupedFlights.reduce((acc, f) => acc + f.scenicScore, 0) / groupedFlights.length),
        description: `All available flights for your selected date`
      }
    ];

    // Create groups for each view type
    const viewTypes: ViewPreference[] = ['sunrise', 'sunset', 'landmarks', 'ocean'];
    
    viewTypes.forEach(viewType => {
      const viewFlights = groupedFlights.filter(flight => 
        flight.scenicViews.includes(viewType)
      );

      if (viewFlights.length > 0) {
        groups.push({
          viewType,
          flights: viewFlights,
          scenicScore: Math.round(viewFlights.reduce((acc, f) => acc + f.scenicScore, 0) / viewFlights.length),
          description: getViewDescription(viewType)
        });
      }
    });

    return groups;
  };

  const generateMockScenicViews = (flight: any): ViewPreference[] => {
    const views: ViewPreference[] = [];
    
    // Mock logic based on airline/flight number
    const flightNum = flight.flightNumber || '';
    const airline = flight.airline || '';
    
    // Early morning flights get sunrise
    if (flightNum.includes('6') || airline.includes('Emirates') || airline.includes('Qatar')) {
      views.push('sunrise');
    }
    
    // Evening flights get sunset
    if (flightNum.includes('8') || airline.includes('Lufthansa') || airline.includes('British')) {
      views.push('sunset');
    }
    
    // International flights get ocean views
    if (airline.includes('Emirates') || airline.includes('Qatar') || airline.includes('Singapore')) {
      views.push('ocean');
    }
    
    // European routes get landmarks
    if (airline.includes('Lufthansa') || airline.includes('KLM') || airline.includes('Swiss')) {
      views.push('landmarks');
    }
    
    return views.length > 0 ? views : ['landmarks']; // Default to landmarks
  };

  const getViewDescription = (viewType: ViewPreference): string => {
    switch (viewType) {
      case 'sunrise':
        return 'Perfect for early morning flights with spectacular sunrise views';
      case 'sunset':
        return 'Evening departures offering beautiful sunset panoramas';
      case 'landmarks':
        return 'Routes featuring famous landmarks and scenic landscapes';
      case 'ocean':
        return 'Overwater flights with stunning ocean and coastal views';
      default:
        return '';
    }
  };

  const getViewIcon = (viewType: ViewPreference | 'all') => {
    switch (viewType) {
      case 'sunrise':
        return <Sun className="text-orange-500" size={20} />;
      case 'sunset':
        return <Sunset className="text-pink-500" size={20} />;
      case 'landmarks':
        return <Mountain className="text-blue-500" size={20} />;
      case 'ocean':
        return <Waves className="text-cyan-500" size={20} />;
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