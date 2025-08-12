// Comprehensive city database for fuzzy search
export interface CityData {
  name: string;
  code: string;
  country: string;
  lat: number;
  lng: number;
  searchTerms: string[]; // Alternative names and common misspellings
}

export const cities: CityData[] = [
  // Major US Cities
  { 
    name: "New York", 
    code: "NYC", 
    country: "United States", 
    lat: 40.7128, 
    lng: -74.0060,
    searchTerms: ["new york", "nyc", "new york city", "manhattan", "big apple"]
  },
  { 
    name: "Los Angeles", 
    code: "LAX", 
    country: "United States", 
    lat: 34.0522, 
    lng: -118.2437,
    searchTerms: ["los angeles", "la", "lax", "angeles", "hollywood"]
  },
  { 
    name: "Chicago", 
    code: "CHI", 
    country: "United States", 
    lat: 41.8781, 
    lng: -87.6298,
    searchTerms: ["chicago", "chi", "windy city", "chicogo"]
  },
  { 
    name: "Miami", 
    code: "MIA", 
    country: "United States", 
    lat: 25.7617, 
    lng: -80.1918,
    searchTerms: ["miami", "mia", "south beach"]
  },
  { 
    name: "San Francisco", 
    code: "SFO", 
    country: "United States", 
    lat: 37.7749, 
    lng: -122.4194,
    searchTerms: ["san francisco", "sf", "sfo", "frisco"]
  },
  
  // European Cities
  { 
    name: "London", 
    code: "LHR", 
    country: "United Kingdom", 
    lat: 51.5074, 
    lng: -0.1278,
    searchTerms: ["london", "lhr", "england", "uk"]
  },
  { 
    name: "Paris", 
    code: "CDG", 
    country: "France", 
    lat: 48.8566, 
    lng: 2.3522,
    searchTerms: ["paris", "cdg", "france"]
  },
  { 
    name: "Berlin", 
    code: "BER", 
    country: "Germany", 
    lat: 52.5200, 
    lng: 13.4050,
    searchTerms: ["berlin", "ber", "germany", "deutschland"]
  },
  { 
    name: "Rome", 
    code: "FCO", 
    country: "Italy", 
    lat: 41.9028, 
    lng: 12.4964,
    searchTerms: ["rome", "roma", "fco", "italy"]
  },
  { 
    name: "Madrid", 
    code: "MAD", 
    country: "Spain", 
    lat: 40.4168, 
    lng: -3.7038,
    searchTerms: ["madrid", "mad", "spain", "espana"]
  },
  { 
    name: "Amsterdam", 
    code: "AMS", 
    country: "Netherlands", 
    lat: 52.3676, 
    lng: 4.9041,
    searchTerms: ["amsterdam", "ams", "netherlands", "holland"]
  },
  
  // Asian Cities
  { 
    name: "Tokyo", 
    code: "NRT", 
    country: "Japan", 
    lat: 35.6762, 
    lng: 139.6503,
    searchTerms: ["tokyo", "nrt", "japan", "tokio"]
  },
  { 
    name: "Mumbai", 
    code: "BOM", 
    country: "India", 
    lat: 19.0760, 
    lng: 72.8777,
    searchTerms: ["mumbai", "bom", "bombay", "india"]
  },
  { 
    name: "Delhi", 
    code: "DEL", 
    country: "India", 
    lat: 28.7041, 
    lng: 77.1025,
    searchTerms: ["delhi", "del", "new delhi", "india"]
  },
  { 
    name: "Singapore", 
    code: "SIN", 
    country: "Singapore", 
    lat: 1.3521, 
    lng: 103.8198,
    searchTerms: ["singapore", "sin", "singapur"]
  },
  { 
    name: "Hong Kong", 
    code: "HKG", 
    country: "Hong Kong", 
    lat: 22.3193, 
    lng: 114.1694,
    searchTerms: ["hong kong", "hkg", "hongkong"]
  },
  { 
    name: "Bangkok", 
    code: "BKK", 
    country: "Thailand", 
    lat: 13.7563, 
    lng: 100.5018,
    searchTerms: ["bangkok", "bkk", "thailand", "bangcock"]
  },
  
  // Middle East & Africa
  { 
    name: "Dubai", 
    code: "DXB", 
    country: "UAE", 
    lat: 25.2048, 
    lng: 55.2708,
    searchTerms: ["dubai", "dxb", "uae", "emirates"]
  },
  { 
    name: "Cairo", 
    code: "CAI", 
    country: "Egypt", 
    lat: 30.0444, 
    lng: 31.2357,
    searchTerms: ["cairo", "cai", "egypt", "kairo"]
  },
  
  // South America
  { 
    name: "São Paulo", 
    code: "GRU", 
    country: "Brazil", 
    lat: -23.5505, 
    lng: -46.6333,
    searchTerms: ["sao paulo", "gru", "brazil", "sao paolo"]
  },
  { 
    name: "Buenos Aires", 
    code: "EZE", 
    country: "Argentina", 
    lat: -34.6037, 
    lng: -58.3816,
    searchTerms: ["buenos aires", "eze", "argentina", "buenas aires"]
  },
  
  // Australia & Oceania
  { 
    name: "Sydney", 
    code: "SYD", 
    country: "Australia", 
    lat: -33.8688, 
    lng: 151.2093,
    searchTerms: ["sydney", "syd", "australia", "sidney"]
  },
  { 
    name: "Melbourne", 
    code: "MEL", 
    country: "Australia", 
    lat: -37.8136, 
    lng: 144.9631,
    searchTerms: ["melbourne", "mel", "australia", "melbourn"]
  }
];

// Simple fuzzy search function
export function fuzzySearchCities(query: string): CityData[] {
  if (!query || query.length < 2) return [];
  
  const normalizedQuery = query.toLowerCase().trim();
  
  // Exact matches first
  const exactMatches = cities.filter(city => 
    city.name.toLowerCase() === normalizedQuery ||
    city.code.toLowerCase() === normalizedQuery ||
    city.searchTerms.some(term => term === normalizedQuery)
  );
  
  // Partial matches
  const partialMatches = cities.filter(city => 
    !exactMatches.includes(city) &&
    (city.name.toLowerCase().includes(normalizedQuery) ||
     city.code.toLowerCase().includes(normalizedQuery) ||
     city.searchTerms.some(term => term.includes(normalizedQuery)))
  );
  
  // Fuzzy matches (simple Levenshtein-like)
  const fuzzyMatches = cities.filter(city => {
    if (exactMatches.includes(city) || partialMatches.includes(city)) return false;
    
    return city.searchTerms.some(term => {
      const distance = calculateSimpleDistance(normalizedQuery, term);
      return distance <= Math.min(2, Math.floor(term.length * 0.3));
    });
  });
  
  return [...exactMatches, ...partialMatches, ...fuzzyMatches].slice(0, 8);
}

function calculateSimpleDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  
  const matrix = [];
  
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[b.length][a.length];
}