import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Bell, Trash2, Plane, Calendar, MapPin } from "lucide-react";

interface SeatAlert {
  id: string;
  flightNumber: string;
  aircraft: string;
  from: string;
  to: string;
  date: string;
  seats: string[];
  notified?: boolean;
  createdAt: Date;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<SeatAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const response = await apiRequest("GET", "/api/alerts");
      const data = await response.json();
      setAlerts(data.alerts || []);
    } catch (error: any) {
      toast({
        title: "Failed to load alerts",
        description: error.message || "Could not load your alerts.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteAlert = async (alertId: string) => {
    try {
      await apiRequest("DELETE", `/api/alerts/${alertId}`);
      setAlerts(prev => prev.filter(alert => alert.id !== alertId));
      toast({
        title: "Alert removed",
        description: "The alert has been successfully removed.",
      });
    } catch (error: any) {
      toast({
        title: "Failed to remove alert",
        description: error.message || "Could not remove the alert.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-soft-sky to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-aviation-blue mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your alerts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-soft-sky to-white">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm border-b border-blue-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-aviation-blue to-sky-blue rounded-xl flex items-center justify-center">
                <Bell className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-aviation-blue">Seat Alerts</h1>
                <p className="text-xs text-slate-500">Manage your scenic seat notifications</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-aviation-blue mb-4">Your Seat Alerts</h2>
          <p className="text-lg text-slate-600">
            Track your preferred scenic seats and get notified when they become available
          </p>
        </div>

        {alerts.length === 0 ? (
          <Card className="bg-white rounded-3xl shadow-xl p-12 text-center">
            <Bell className="mx-auto mb-4 text-slate-400" size={48} />
            <h3 className="text-xl font-semibold text-slate-600 mb-2">No alerts set</h3>
            <p className="text-slate-500 mb-6">
              You haven't set any seat alerts yet. Search for flights and set alerts on scenic seats to get started.
            </p>
            <Button 
              onClick={() => window.location.href = '/'}
              className="bg-gradient-to-r from-aviation-blue to-sky-blue text-white"
            >
              Search Flights
            </Button>
          </Card>
        ) : (
          <div className="grid gap-6">
            {alerts.map((alert) => (
              <Card key={alert.id} className="bg-white rounded-3xl shadow-xl p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-aviation-blue to-sky-blue rounded-xl flex items-center justify-center">
                        <Plane className="text-white" size={20} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-aviation-blue">
                          {alert.flightNumber}
                        </h3>
                        <p className="text-sm text-slate-600">{alert.aircraft}</p>
                      </div>
                      {alert.notified && (
                        <Badge className="bg-green-500 text-white">
                          Notified
                        </Badge>
                      )}
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center space-x-2">
                        <MapPin className="text-slate-400" size={16} />
                        <div>
                          <p className="text-sm font-medium text-slate-700">Route</p>
                          <p className="text-sm text-slate-600">
                            {alert.from} → {alert.to}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Calendar className="text-slate-400" size={16} />
                        <div>
                          <p className="text-sm font-medium text-slate-700">Date</p>
                          <p className="text-sm text-slate-600">
                            {new Date(alert.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Bell className="text-slate-400" size={16} />
                        <div>
                          <p className="text-sm font-medium text-slate-700">Watching</p>
                          <p className="text-sm text-slate-600">
                            {alert.seats.length > 0 
                              ? `${alert.seats.length} specific seat${alert.seats.length > 1 ? 's' : ''}`
                              : 'All scenic seats'
                            }
                          </p>
                        </div>
                      </div>
                    </div>

                    {alert.seats.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-slate-700 mb-2">Specific Seats:</p>
                        <div className="flex flex-wrap gap-2">
                          {alert.seats.map((seat) => (
                            <Badge key={seat} variant="outline" className="text-slate-600">
                              {seat}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-slate-500">
                      Alert created: {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteAlert(alert.id)}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 