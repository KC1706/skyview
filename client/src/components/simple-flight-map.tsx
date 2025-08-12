import { useEffect, useState, useRef } from 'react';
import { SafeMapWrapper } from './safe-map-wrapper';

interface SimpleFlightMapProps {
  flightData: any;
}

export default function SimpleFlightMap({ flightData }: SimpleFlightMapProps) {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Parse coordinates safely
  const parseCoordinates = (coords: any): [number, number] | null => {
    try {
      if (!coords) return null;
      if (Array.isArray(coords) && coords.length === 2) {
        const [lat, lng] = coords;
        if (typeof lat === 'number' && typeof lng === 'number' && 
            !isNaN(lat) && !isNaN(lng) &&
            lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          return [lat, lng];
        }
      }
      if (typeof coords === 'string') {
        const [lat, lng] = coords.split(',').map(Number);
        if (!isNaN(lat) && !isNaN(lng) && 
            lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          return [lat, lng];
        }
      }
    } catch (error) {
      console.warn('Error parsing coordinates:', error);
    }
    return null;
  };

  const departureCoords = parseCoordinates(flightData?.departureCoordinates);
  const destinationCoords = parseCoordinates(flightData?.destinationCoordinates);

  useEffect(() => {
    if (!departureCoords || !destinationCoords || !mapContainerRef.current) {
      return;
    }

    // Dynamic import to avoid SSR issues
    let mapInstance: any = null;
    
    const initializeMap = async () => {
      try {
        // Only load Leaflet if we have valid coordinates and container
        const L = await import('leaflet');
        await import('leaflet/dist/leaflet.css');

        // Fix default markers
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });

        if (!mapContainerRef.current) return;

        // Clear any existing content
        mapContainerRef.current.innerHTML = '';

        // Create map with error handling
        const centerLat = (departureCoords[0] + destinationCoords[0]) / 2;
        const centerLng = (departureCoords[1] + destinationCoords[1]) / 2;

        mapInstance = L.map(mapContainerRef.current, {
          preferCanvas: true,
          zoomControl: true,
          scrollWheelZoom: true,
          doubleClickZoom: true,
          touchZoom: true,
        }).setView([centerLat, centerLng], 4);

        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 18,
        }).addTo(mapInstance);

        // Add markers
        L.marker(departureCoords)
          .addTo(mapInstance)
          .bindPopup(`<div style="text-align: center;"><strong>✈️ Departure</strong><br/>${flightData.departure}</div>`);

        L.marker(destinationCoords)
          .addTo(mapInstance)
          .bindPopup(`<div style="text-align: center;"><strong>🎯 Destination</strong><br/>${flightData.destination}</div>`);

        // Add flight path
        const flightPath = L.polyline([departureCoords, destinationCoords], {
          color: '#3b82f6',
          weight: 4,
          opacity: 0.8,
          dashArray: '10, 5'
        }).addTo(mapInstance);

        // Fit bounds
        const group = L.featureGroup([
          L.marker(departureCoords),
          L.marker(destinationCoords),
          flightPath
        ]);
        
        mapInstance.fitBounds(group.getBounds(), { padding: [20, 20] });

        setMapLoaded(true);
      } catch (error) {
        console.error('Error initializing map:', error);
        setMapError(true);
      }
    };

    const timer = setTimeout(initializeMap, 200);

    return () => {
      clearTimeout(timer);
      if (mapInstance) {
        try {
          mapInstance.remove();
        } catch (error) {
          console.warn('Error cleaning up map:', error);
        }
      }
    };
  }, [departureCoords, destinationCoords, flightData]);

  if (!departureCoords || !destinationCoords) {
    return (
      <div className="w-full h-96 bg-slate-100 rounded-2xl flex items-center justify-center">
        <div className="text-slate-500">
          Flight coordinates not available
        </div>
      </div>
    );
  }

  if (mapError) {
    return (
      <div className="w-full h-96 bg-slate-100 rounded-2xl flex items-center justify-center">
        <div className="text-center text-slate-500">
          <div className="text-2xl mb-3">🗺️</div>
          <div className="font-medium">Interactive map unavailable</div>
          <div className="text-sm mt-2">
            Flight: {flightData.departure} → {flightData.destination}
          </div>
        </div>
      </div>
    );
  }

  return (
    <SafeMapWrapper>
      <div className="w-full h-96 rounded-2xl overflow-hidden shadow-lg">
        {!mapLoaded && (
          <div className="absolute inset-0 bg-slate-100 flex items-center justify-center z-10">
            <div className="text-slate-500 flex items-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-aviation-blue mr-3"></div>
              Loading map...
            </div>
          </div>
        )}
        <div 
          ref={mapContainerRef} 
          className="w-full h-full"
          style={{ minHeight: '384px' }}
        />
      </div>
    </SafeMapWrapper>
  );
}
