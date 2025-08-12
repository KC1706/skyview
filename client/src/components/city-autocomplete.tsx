import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Plane } from "lucide-react";
import { fuzzySearchCities, type CityData } from "@shared/city-data";

interface CityAutocompleteProps {
  value: string;
  onChange: (value: string, cityData?: CityData) => void;
  placeholder?: string;
  label?: string;
}

export function CityAutocomplete({ value, onChange, placeholder = "Enter city name", label }: CityAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<CityData[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (inputValue.length >= 2) {
      const results = fuzzySearchCities(inputValue);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [inputValue]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(newValue);
  };

  const handleSuggestionClick = (city: CityData) => {
    const cityName = `${city.name}, ${city.country}`;
    setInputValue(cityName);
    onChange(cityName, city);
    setShowSuggestions(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="relative">
      {label && (
        <label className="text-sm font-medium text-slate-700 mb-2 block">
          {label}
        </label>
      )}
      
      <Input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (suggestions.length > 0) {
            setShowSuggestions(true);
          }
        }}
        placeholder={placeholder}
        className="w-full"
      />

      {showSuggestions && suggestions.length > 0 && (
        <Card
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 max-h-64 overflow-y-auto bg-white border shadow-lg"
        >
          {suggestions.map((city, index) => (
            <Button
              key={`${city.code}-${index}`}
              variant="ghost"
              className="w-full justify-start p-3 h-auto hover:bg-slate-50 rounded-none border-b border-slate-100 last:border-b-0"
              onClick={() => handleSuggestionClick(city)}
            >
              <div className="flex items-center space-x-3 w-full">
                <div className="w-8 h-8 bg-gradient-to-br from-aviation-blue to-sky-blue rounded-lg flex items-center justify-center flex-shrink-0">
                  <Plane size={16} className="text-white" />
                </div>
                
                <div className="flex-1 text-left">
                  <div className="font-semibold text-slate-800">
                    {city.name}
                  </div>
                  <div className="text-sm text-slate-500">
                    {city.code} • {city.country}
                  </div>
                </div>
                
                <div className="text-xs text-slate-400">
                  <MapPin size={14} />
                </div>
              </div>
            </Button>
          ))}
        </Card>
      )}
    </div>
  );
}