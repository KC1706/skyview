import { useState, useEffect, useRef, ReactNode } from 'react';

interface SafeMapWrapperProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function SafeMapWrapper({ children, fallback }: SafeMapWrapperProps) {
  const [hasError, setHasError] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Add global error handler for Leaflet errors
    const handleError = (event: ErrorEvent) => {
      if (event.error?.message?.includes('_leaflet_pos') || 
          event.error?.message?.includes('leaflet') ||
          event.message?.includes('_leaflet_pos') ||
          event.message?.includes('leaflet')) {
        console.warn('Leaflet error caught and handled:', event.error || event.message);
        setHasError(true);
        event.preventDefault();
        return false;
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (event.reason?.message?.includes('_leaflet_pos') ||
          event.reason?.message?.includes('leaflet')) {
        console.warn('Leaflet promise rejection caught:', event.reason);
        setHasError(true);
        event.preventDefault();
      }
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    // Wait for DOM to be ready
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      clearTimeout(timer);
    };
  }, []);

  if (hasError) {
    return (
      fallback || (
        <div className="w-full h-96 bg-slate-100 rounded-2xl flex items-center justify-center">
          <div className="text-center text-slate-500">
            <div className="text-2xl mb-3">🗺️</div>
            <div className="font-medium">Map temporarily unavailable</div>
            <div className="text-sm mt-2">Flight path information is still available below</div>
          </div>
        </div>
      )
    );
  }

  if (!isReady) {
    return (
      <div className="w-full h-96 bg-slate-100 rounded-2xl flex items-center justify-center">
        <div className="text-slate-500 flex items-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-aviation-blue mr-3"></div>
          Initializing map...
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-96">
      <div style={{ width: '100%', height: '100%' }}>
        {children}
      </div>
    </div>
  );
}
