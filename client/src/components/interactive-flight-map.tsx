import { useEffect, useState, useRef, Component, ErrorInfo, ReactNode, useCallback } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React Leaflet with error handling
try {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  });
} catch (error) {
  console.warn('Leaflet icon configuration error:', error);
}

interface FlightData {
  departure: string;
  destination: string;
  departureCoordinates?: [number, number] | string;
  destinationCoordinates?: [number, number] | string;
  pathCoordinates?: ([number, number] | string)[];
  scenicViews?: string[];
  landmarks?: string[];
  optimalViewSide?: string;
}

interface ScenicPoint {
  position: [number, number];
  name: string;
  type: 'landmark' | 'sunrise' | 'sunset' | 'ocean' | 'mountain';
  description?: string;
  landscape?: string;
}

interface InteractiveFlightMapProps {
  flightData: FlightData;
}

// Custom marker icons for different scenic points
const createCustomIcon = (type: string, color: string) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: ${color};
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: white;
    ">${getIconSymbol(type)}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const getIconSymbol = (type: string): string => {
  switch (type) {
    case 'landmark': return '🏔️';
    case 'sunrise': return '🌅';
    case 'sunset': return '🌇';
    case 'ocean': return '🌊';
    case 'mountain': return '⛰️';
    default: return '📍';
  }
};

const getMarkerColor = (type: string): string => {
  switch (type) {
    case 'landmark': return '#3b82f6';
    case 'sunrise': return '#f97316';
    case 'sunset': return '#ec4899';
    case 'ocean': return '#06b6d4';
    case 'mountain': return '#059669';
    default: return '#6b7280';
  }
};

// Generate scenic points along the flight path
const generateScenicPoints = (flightData: FlightData): ScenicPoint[] => {
  const points: ScenicPoint[] = [];
  
  const departureCoords = parseCoordinates(flightData.departureCoordinates);
  const destinationCoords = parseCoordinates(flightData.destinationCoordinates);
  
  if (!departureCoords || !destinationCoords) {
    return points;
  }

  const [depLat, depLng] = departureCoords;
  const [destLat, destLng] = destinationCoords;
  
  // Sample scenic points along popular flight routes
  const routeKey = `${flightData.departure}-${flightData.destination}`;
  
  // Generate points based on flight path coordinates or interpolate
  const pathCoords = flightData.pathCoordinates?.map(coord => parseCoordinates(coord)).filter(Boolean) as [number, number][] || [];
  const pathPoints = pathCoords.length > 0 ? pathCoords : [
    [depLat, depLng],
    [(depLat + destLat) / 2, (depLng + destLng) / 2],
    [destLat, destLng]
  ];

  // Generate intermediate waypoints for longer flights
  const generateWaypoints = (start: [number, number], end: [number, number], count: number): [number, number][] => {
    const waypoints: [number, number][] = [];
    for (let i = 1; i <= count; i++) {
      const ratio = i / (count + 1);
      waypoints.push([
        start[0] + (end[0] - start[0]) * ratio,
        start[1] + (end[1] - start[1]) * ratio
      ]);
    }
    return waypoints;
  };

  // Create more detailed flight path with waypoints
  const distance = Math.sqrt(Math.pow(destLat - depLat, 2) + Math.pow(destLng - depLng, 2));
  const waypointCount = Math.min(3, Math.floor(distance * 10)); // More waypoints for longer flights
  const waypoints = generateWaypoints([depLat, depLng], [destLat, destLng], waypointCount);
  const detailedPathPoints = [[depLat, depLng], ...waypoints, [destLat, destLng]];

  // Add scenic points based on geographic regions using detailed path
  detailedPathPoints.forEach((point, index) => {
    const [lat, lng] = point;
    
    // North America - Popular landmarks and scenic areas
    if (lat > 25 && lat < 60 && lng > -130 && lng < -60) {
      if (lat > 45 && lng > -125 && lng < -110) {
        points.push({
          position: [lat + (Math.random() - 0.5) * 2, lng + (Math.random() - 0.5) * 2],
          name: "Rocky Mountains",
          type: "mountain",
          description: "Majestic snow-capped peaks and alpine valleys",
          landscape: "Mountain ranges with glacial lakes and evergreen forests"
        });
      }
      
      if (lat > 35 && lat < 45 && lng > -120 && lng < -100) {
        points.push({
          position: [lat + (Math.random() - 0.5) * 2, lng + (Math.random() - 0.5) * 2],
          name: "Great Plains",
          type: "landmark",
          description: "Vast agricultural landscapes",
          landscape: "Rolling farmlands and prairie grasslands stretching to the horizon"
        });
      }
      
      if (lng > -90 && lng < -75) {
        points.push({
          position: [lat + (Math.random() - 0.5) * 2, lng + (Math.random() - 0.5) * 2],
          name: "Atlantic Coast",
          type: "ocean",
          description: "Stunning coastline views",
          landscape: "Atlantic Ocean with sandy beaches, coastal cities, and barrier islands"
        });
      }
    }
    
    // Europe - Historic landmarks and natural features
    if (lat > 35 && lat < 70 && lng > -10 && lng < 40) {
      if (lat > 45 && lng > 5 && lng < 15) {
        points.push({
          position: [lat + (Math.random() - 0.5) * 1, lng + (Math.random() - 0.5) * 1],
          name: "Swiss Alps",
          type: "mountain",
          description: "Iconic Alpine peaks",
          landscape: "Snow-capped mountains with pristine valleys and alpine lakes"
        });
      }
      
      if (lat > 35 && lat < 45 && lng > -5 && lng < 15) {
        points.push({
          position: [lat + (Math.random() - 0.5) * 1, lng + (Math.random() - 0.5) * 1],
          name: "Mediterranean Coast",
          type: "ocean",
          description: "Beautiful Mediterranean views",
          landscape: "Turquoise Mediterranean waters with coastal mountains and historic cities"
        });
      }
    }
    
    // Add sunrise/sunset points based on flight timing
    if (flightData.scenicViews?.includes('sunrise') && index === Math.floor(detailedPathPoints.length / 3)) {
      points.push({
        position: [lat, lng],
        name: "Sunrise View",
        type: "sunrise",
        description: "Perfect sunrise viewing opportunity",
        landscape: "Golden light illuminating the landscape below"
      });
    }
    
    if (flightData.scenicViews?.includes('sunset') && index === Math.floor((detailedPathPoints.length * 2) / 3)) {
      points.push({
        position: [lat, lng],
        name: "Sunset View", 
        type: "sunset",
        description: "Spectacular sunset views",
        landscape: "Warm orange and pink hues painting the sky and terrain"
      });
    }
  });

  // Add specific landmarks if mentioned - distribute along detailed path
  if (flightData.landmarks && flightData.landmarks.length > 0) {
    flightData.landmarks.forEach((landmark, index) => {
      if (index < detailedPathPoints.length - 2) {
        // Skip first and last points (departure/destination)
        const pointIndex = Math.floor(((index + 1) / flightData.landmarks!.length) * (detailedPathPoints.length - 2)) + 1;
        const point = detailedPathPoints[pointIndex];
        points.push({
          position: [point[0] + (Math.random() - 0.5) * 0.5, point[1] + (Math.random() - 0.5) * 0.5],
          name: landmark,
          type: "landmark",
          description: `Notable landmark: ${landmark}`,
          landscape: "Historic or geographic features visible from aircraft"
        });
      }
    });
  }

  // Add additional landmark markers based on known scenic routes
  const addLandmarksByRoute = () => {
    const route = `${flightData.departure?.toLowerCase()}-${flightData.destination?.toLowerCase()}`;
    
    // Transcontinental US routes
    if ((route.includes('new york') || route.includes('nyc')) && (route.includes('los angeles') || route.includes('lax'))) {
      const midPoint = detailedPathPoints[Math.floor(detailedPathPoints.length / 2)];
      points.push({
        position: [midPoint[0], midPoint[1]],
        name: "Great Plains",
        type: "landmark",
        description: "Vast agricultural landscapes stretching to the horizon",
        landscape: "Endless farmland creating geometric patterns below"
      });
    }
    
    // European routes
    if (route.includes('london') && route.includes('paris')) {
      const midPoint = detailedPathPoints[Math.floor(detailedPathPoints.length / 2)];
      points.push({
        position: [midPoint[0], midPoint[1]],
        name: "English Channel",
        type: "ocean",
        description: "Historic waterway between England and France",
        landscape: "Narrow strait with coastal cliffs and shipping lanes"
      });
    }
    
    // Trans-Pacific routes
    if ((route.includes('tokyo') || route.includes('nrt')) && (route.includes('san francisco') || route.includes('sfo'))) {
      const quarterPoint = detailedPathPoints[Math.floor(detailedPathPoints.length / 4)];
      points.push({
        position: [quarterPoint[0], quarterPoint[1]],
        name: "North Pacific",
        type: "ocean",
        description: "Vast Pacific Ocean stretching endlessly",
        landscape: "Deep blue ocean with occasional cloud formations"
      });
    }
  };
  
  addLandmarksByRoute();

  return points;
};

// Error boundary for handling Leaflet errors
class MapErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Map component error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-96 bg-slate-100 rounded-2xl flex items-center justify-center">
          <div className="text-center text-slate-500">
            <div className="text-lg mb-2">🗺️</div>
            <div>Unable to load interactive map</div>
            <div className="text-sm mt-1">Please refresh the page to try again</div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Helper function to parse coordinates from string or array format
const parseCoordinates = (coords: [number, number] | string | undefined): [number, number] | null => {
  if (!coords) return null;
  if (Array.isArray(coords)) return coords;
  if (typeof coords === 'string') {
    const [lat, lng] = coords.split(',').map(Number);
    if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
  }
  return null;
};

// Component to fit map bounds to show the flight path with error handling
function MapBounds({ bounds }: { bounds: L.LatLngBounds }) {
  const map = useMap();
  const [boundsSet, setBoundsSet] = useState(false);
  
  useEffect(() => {
    if (!map || !bounds || boundsSet) return;
    
    try {
      // Multiple checks to ensure map is ready
      const checkAndSetBounds = () => {
        if (map && map.getContainer && map.fitBounds && bounds.isValid()) {
          const container = map.getContainer();
          if (container && container.offsetWidth > 0 && container.offsetHeight > 0) {
            map.fitBounds(bounds, { 
              padding: [20, 20],
              maxZoom: 10,
              animate: false // Disable animation to prevent timing issues
            });
            setBoundsSet(true);
          }
        }
      };

      // Try immediately
      checkAndSetBounds();
      
      // If not successful, try with delays
      const timer1 = setTimeout(checkAndSetBounds, 100);
      const timer2 = setTimeout(checkAndSetBounds, 300);
      
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    } catch (error) {
      console.warn('Map bounds fitting error:', error);
    }
  }, [map, bounds, boundsSet]);
  
  // Reset boundsSet when bounds change
  useEffect(() => {
    setBoundsSet(false);
  }, [bounds]);
  
  return null;
}

export default function InteractiveFlightMap({ flightData }: InteractiveFlightMapProps) {
  const [scenicPoints, setScenicPoints] = useState<ScenicPoint[]>([]);
  const [mapKey, setMapKey] = useState(0);
  const [isMapReady, setIsMapReady] = useState(false);
  const [isComponentMounted, setIsComponentMounted] = useState(false);
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  // Parse coordinates from string or array format with validation
  const departureCoords = parseCoordinates(flightData.departureCoordinates);
  const destinationCoords = parseCoordinates(flightData.destinationCoordinates);
  
  // Validate coordinates are valid lat/lng pairs
  const isValidCoordinate = (coord: [number, number] | null): coord is [number, number] => {
    return coord !== null && 
           !isNaN(coord[0]) && !isNaN(coord[1]) &&
           coord[0] >= -90 && coord[0] <= 90 &&
           coord[1] >= -180 && coord[1] <= 180;
  };

  // Safe map cleanup function
  const cleanupMap = useCallback(() => {
    if (mapRef.current) {
      try {
        mapRef.current.off();
        mapRef.current.remove();
        mapRef.current = null;
      } catch (error) {
        console.warn('Error cleaning up map:', error);
      }
    }
  }, []);

  // Component mount/unmount handling
  useEffect(() => {
    setIsComponentMounted(true);
    return () => {
      setIsComponentMounted(false);
      cleanupMap();
    };
  }, [cleanupMap]);
  
  useEffect(() => {
    if (!isComponentMounted) return;
    
    if (isValidCoordinate(departureCoords) && isValidCoordinate(destinationCoords)) {
      try {
        // Add a small delay to ensure DOM is ready
        const timer = setTimeout(() => {
          if (isComponentMounted) {
            const points = generateScenicPoints(flightData);
            setScenicPoints(points);
            setMapKey(prev => prev + 1);
            setIsMapReady(true);
          }
        }, 50);
        
        return () => clearTimeout(timer);
      } catch (error) {
        console.warn('Error generating scenic points:', error);
        setScenicPoints([]);
        setIsMapReady(false);
      }
    } else {
      setIsMapReady(false);
      setScenicPoints([]);
    }
  }, [flightData, flightData.departure, flightData.destination, flightData.scenicViews, departureCoords, destinationCoords, isComponentMounted]);

  if (!isValidCoordinate(departureCoords) || !isValidCoordinate(destinationCoords) || !isMapReady || !isComponentMounted) {
    return (
      <div className="w-full h-96 bg-slate-100 rounded-2xl flex items-center justify-center">
        <div className="text-slate-500 flex items-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-aviation-blue mr-3"></div>
          {!isValidCoordinate(departureCoords) || !isValidCoordinate(destinationCoords) 
            ? 'Loading flight coordinates...' 
            : !isComponentMounted 
            ? 'Initializing map component...'
            : 'Preparing interactive map...'}
        </div>
      </div>
    );
  }

  // Parse path coordinates with validation
  const pathCoords = flightData.pathCoordinates?.map(coord => parseCoordinates(coord)).filter(coord => isValidCoordinate(coord)) as [number, number][] || [];
  
  const flightPath = pathCoords.length > 0 ? pathCoords : [
    departureCoords,
    [
      (departureCoords[0] + destinationCoords[0]) / 2,
      (departureCoords[1] + destinationCoords[1]) / 2
    ],
    destinationCoords
  ];

  // Create bounds for the map with error handling
  let bounds: L.LatLngBounds;
  try {
    const validPoints = [
      departureCoords,
      destinationCoords,
      ...scenicPoints.filter(p => isValidCoordinate(p.position)).map(p => p.position)
    ];
    bounds = L.latLngBounds(validPoints);
  } catch (error) {
    console.warn('Error creating bounds:', error);
    bounds = L.latLngBounds([departureCoords, destinationCoords]);
  }

  // Calculate center point
  const center: [number, number] = [
    (departureCoords[0] + destinationCoords[0]) / 2,
    (departureCoords[1] + destinationCoords[1]) / 2
  ];

  return (
    <MapErrorBoundary>
      <div 
        ref={containerRef}
        className="w-full h-96 rounded-2xl overflow-hidden shadow-lg"
        style={{ position: 'relative' }}
      >
        {isComponentMounted && (
          <MapContainer
            key={`map-${mapKey}`}
            center={center}
            zoom={4}
            className="w-full h-full"
            scrollWheelZoom={true}
            whenCreated={(mapInstance) => {
              if (isComponentMounted) {
                mapRef.current = mapInstance;
                // Ensure the map renders properly
                setTimeout(() => {
                  if (mapInstance && mapInstance.invalidateSize) {
                    mapInstance.invalidateSize();
                  }
                }, 100);
              }
            }}
            style={{ height: '100%', width: '100%', position: 'absolute' }}
            preferCanvas={true}
          >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          <MapBounds bounds={bounds} />
          
          {/* Flight path line */}
          <Polyline
            positions={flightPath}
            pathOptions={{
              color: '#3b82f6',
              weight: 4,
              opacity: 0.8,
              dashArray: '10, 5'
            }}
          />
          
          {/* Departure marker - only render if coordinates are valid */}
          {isValidCoordinate(departureCoords) && (
            <Marker position={departureCoords}>
              <Popup>
                <div className="text-center">
                  <h3 className="font-semibold text-green-600">✈️ Departure</h3>
                  <p className="font-medium">{flightData.departure}</p>
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Destination marker - only render if coordinates are valid */}
          {isValidCoordinate(destinationCoords) && (
            <Marker position={destinationCoords}>
              <Popup>
                <div className="text-center">
                  <h3 className="font-semibold text-red-600">🎯 Destination</h3>
                  <p className="font-medium">{flightData.destination}</p>
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Scenic point markers - only render valid coordinates */}
          {scenicPoints
            .filter(point => isValidCoordinate(point.position))
            .map((point, index) => (
              <Marker
                key={`${point.name}-${index}`}
                position={point.position}
                icon={createCustomIcon(point.type, getMarkerColor(point.type))}
              >
                <Popup maxWidth={300}>
                  <div className="text-sm">
                    <h3 className="font-semibold text-slate-700 mb-2 flex items-center">
                      <span className="mr-2">{getIconSymbol(point.type)}</span>
                      {point.name}
                    </h3>
                    {point.description && (
                      <p className="text-slate-600 mb-2">{point.description}</p>
                    )}
                    {point.landscape && (
                      <div className="bg-blue-50 p-2 rounded">
                        <p className="text-xs text-blue-700">
                          <strong>Landscape:</strong> {point.landscape}
                        </p>
                      </div>
                    )}
                    {flightData.optimalViewSide && (
                      <p className="text-xs text-slate-500 mt-2">
                        Best viewed from the {flightData.optimalViewSide} side of the aircraft
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}
      </div>
    </MapErrorBoundary>
  );
}
