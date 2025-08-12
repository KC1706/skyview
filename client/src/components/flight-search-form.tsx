import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { flightSearchSchema, type FlightSearch } from "@shared/schema";
import { Plane, Search, Calendar, Clock, Eye, Sun, Mountain, Waves, Sunset } from "lucide-react";

interface FlightSearchFormProps {
  onSearchComplete: (result: any) => void;
}

export function FlightSearchForm({ onSearchComplete }: FlightSearchFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState<FlightSearch>({
    departure: "",
    destination: "",
    flightDate: "",
    departureTime: "",
    viewPreferences: []
  });

  const searchMutation = useMutation({
    mutationFn: async (data: FlightSearch) => {
      const response = await apiRequest("POST", "/api/flights/search", data);
      return await response.json();
    },
    onSuccess: (result) => {
      toast({
        title: "Flight Analysis Complete!",
        description: "Your seat recommendations are ready.",
      });
      onSearchComplete(result);
    },
    onError: (error: any) => {
      toast({
        title: "Search Failed",
        description: error.message || "Please try again with different cities.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const validatedData = flightSearchSchema.parse(formData);
      searchMutation.mutate(validatedData);
    } catch (error: any) {
      toast({
        title: "Invalid Input",
        description: error.errors?.[0]?.message || "Please check your input.",
        variant: "destructive",
      });
    }
  };

  const handleInputChange = (field: keyof FlightSearch, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const togglePreference = (preference: string) => {
    setFormData(prev => ({
      ...prev,
      viewPreferences: prev.viewPreferences.includes(preference as any)
        ? prev.viewPreferences.filter(p => p !== preference)
        : [...prev.viewPreferences, preference as any]
    }));
  };

  const preferenceButtons = [
    { value: "sunrise", label: "Sunrise", icon: Sun, color: "orange" },
    { value: "sunset", label: "Sunset", icon: Sunset, color: "pink" },
    { value: "landmarks", label: "Landmarks", icon: Mountain, color: "blue" },
    { value: "ocean", label: "Ocean Views", icon: Waves, color: "blue" }
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl border border-blue-100 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Route Selection */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="block text-sm font-semibold text-slate-700 mb-2">
                <Plane className="inline w-4 h-4 text-aviation-blue mr-2" />
                Departure City
              </Label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Enter departure city"
                  value={formData.departure}
                  onChange={(e) => handleInputChange("departure", e.target.value)}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-aviation-blue focus:outline-none transition-colors"
                />
                <div className="absolute right-3 top-3 text-slate-400">
                  <Search size={16} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="block text-sm font-semibold text-slate-700 mb-2">
                <Plane className="inline w-4 h-4 text-aviation-blue mr-2 rotate-45" />
                Destination City
              </Label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Enter destination city"
                  value={formData.destination}
                  onChange={(e) => handleInputChange("destination", e.target.value)}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-aviation-blue focus:outline-none transition-colors"
                />
                <div className="absolute right-3 top-3 text-slate-400">
                  <Search size={16} />
                </div>
              </div>
            </div>
          </div>

          {/* Date and Time */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="block text-sm font-semibold text-slate-700 mb-2">
                <Calendar className="inline w-4 h-4 text-aviation-blue mr-2" />
                Flight Date
              </Label>
              <Input
                type="date"
                value={formData.flightDate}
                onChange={(e) => handleInputChange("flightDate", e.target.value)}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-aviation-blue focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-2">
              <Label className="block text-sm font-semibold text-slate-700 mb-2">
                <Clock className="inline w-4 h-4 text-aviation-blue mr-2" />
                Departure Time
              </Label>
              <Input
                type="time"
                value={formData.departureTime}
                onChange={(e) => handleInputChange("departureTime", e.target.value)}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-aviation-blue focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* View Preferences */}
          <div className="space-y-4">
            <Label className="block text-sm font-semibold text-slate-700 mb-3">
              <Eye className="inline w-4 h-4 text-aviation-blue mr-2" />
              What would you like to see?
            </Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {preferenceButtons.map(({ value, label, icon: Icon, color }) => {
                const isSelected = formData.viewPreferences.includes(value as any);
                const colorClasses = {
                  orange: isSelected ? "border-sunrise-orange bg-orange-50" : "hover:border-sunrise-orange hover:bg-orange-50",
                  pink: isSelected ? "border-sunset-pink bg-pink-50" : "hover:border-sunset-pink hover:bg-pink-50",
                  blue: isSelected ? "border-sky-blue bg-blue-50" : "hover:border-sky-blue hover:bg-blue-50"
                };
                
                return (
                  <Button
                    key={value}
                    type="button"
                    variant="outline"
                    onClick={() => togglePreference(value)}
                    className={`p-4 border-2 ${isSelected ? colorClasses[color as keyof typeof colorClasses] : 'border-slate-200'} ${colorClasses[color as keyof typeof colorClasses]} rounded-xl transition-colors text-center group h-auto flex-col`}
                  >
                    <Icon className={`text-2xl mb-2 group-hover:scale-110 transition-transform ${
                      color === 'orange' ? 'text-sunrise-orange' :
                      color === 'pink' ? 'text-sunset-pink' :
                      'text-sky-blue'
                    }`} size={24} />
                    <span className="text-sm font-medium text-slate-700">{label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          <Button
            type="submit"
            disabled={searchMutation.isPending}
            className="w-full bg-gradient-to-r from-aviation-blue to-sky-blue text-white py-4 px-8 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-blue-600 transition-all duration-300 transform hover:scale-[1.02] shadow-lg"
          >
            {searchMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Finding Perfect Seats...
              </>
            ) : (
              <>
                <Search className="mr-3" size={20} />
                Find My Perfect Seat
              </>
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
