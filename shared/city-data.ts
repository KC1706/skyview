// Comprehensive city database for fuzzy search (shared between client and server)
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
  },

  // Additional Indian Cities
  { 
    name: "Kolkata", 
    code: "CCU", 
    country: "India", 
    lat: 22.5726, 
    lng: 88.3639,
    searchTerms: ["kolkata", "ccu", "calcutta", "india"]
  },
  { 
    name: "Chennai", 
    code: "MAA", 
    country: "India", 
    lat: 13.0827, 
    lng: 80.2707,
    searchTerms: ["chennai", "maa", "madras", "india"]
  },
  { 
    name: "Hyderabad", 
    code: "HYD", 
    country: "India", 
    lat: 17.3850, 
    lng: 78.4867,
    searchTerms: ["hyderabad", "hyd", "india"]
  },
  { 
    name: "Pune", 
    code: "PNQ", 
    country: "India", 
    lat: 18.5204, 
    lng: 73.8567,
    searchTerms: ["pune", "pnq", "india"]
  },
  { 
    name: "Ahmedabad", 
    code: "AMD", 
    country: "India", 
    lat: 23.0225, 
    lng: 72.5714,
    searchTerms: ["ahmedabad", "amd", "india"]
  },
  { 
    name: "Jaipur", 
    code: "JAI", 
    country: "India", 
    lat: 26.9124, 
    lng: 75.7873,
    searchTerms: ["jaipur", "jai", "india", "pink city"]
  },
  { 
    name: "Kochi", 
    code: "COK", 
    country: "India", 
    lat: 9.9312, 
    lng: 76.2673,
    searchTerms: ["kochi", "cok", "cochin", "india"]
  },
  { 
    name: "Goa", 
    code: "GOI", 
    country: "India", 
    lat: 15.3804, 
    lng: 73.8370,
    searchTerms: ["goa", "goi", "india", "panaji"]
  },

  // Additional European Cities
  { 
    name: "Zurich", 
    code: "ZUR", 
    country: "Switzerland", 
    lat: 47.3769, 
    lng: 8.5417,
    searchTerms: ["zurich", "zur", "switzerland"]
  },
  { 
    name: "Vienna", 
    code: "VIE", 
    country: "Austria", 
    lat: 48.2082, 
    lng: 16.3738,
    searchTerms: ["vienna", "vie", "austria", "wien"]
  },
  { 
    name: "Barcelona", 
    code: "BCN", 
    country: "Spain", 
    lat: 41.3851, 
    lng: 2.1734,
    searchTerms: ["barcelona", "bcn", "spain", "catalunya"]
  },
  { 
    name: "Milan", 
    code: "MXP", 
    country: "Italy", 
    lat: 45.4642, 
    lng: 9.1900,
    searchTerms: ["milan", "mxp", "italy", "milano"]
  },
  { 
    name: "Munich", 
    code: "MUC", 
    country: "Germany", 
    lat: 48.1351, 
    lng: 11.5820,
    searchTerms: ["munich", "muc", "germany", "münchen"]
  },
  { 
    name: "Frankfurt", 
    code: "FRA", 
    country: "Germany", 
    lat: 50.1109, 
    lng: 8.6821,
    searchTerms: ["frankfurt", "fra", "germany"]
  },
  { 
    name: "Istanbul", 
    code: "IST", 
    country: "Turkey", 
    lat: 41.0082, 
    lng: 28.9784,
    searchTerms: ["istanbul", "ist", "turkey", "constantinople"]
  },
  { 
    name: "Athens", 
    code: "ATH", 
    country: "Greece", 
    lat: 37.9755, 
    lng: 23.7348,
    searchTerms: ["athens", "ath", "greece"]
  },

  // Additional Asian Cities
  { 
    name: "Osaka", 
    code: "KIX", 
    country: "Japan", 
    lat: 34.6937, 
    lng: 135.5023,
    searchTerms: ["osaka", "kix", "japan"]
  },
  { 
    name: "Seoul", 
    code: "ICN", 
    country: "South Korea", 
    lat: 37.5665, 
    lng: 126.9780,
    searchTerms: ["seoul", "icn", "korea", "south korea"]
  },
  { 
    name: "Taipei", 
    code: "TPE", 
    country: "Taiwan", 
    lat: 25.0330, 
    lng: 121.5654,
    searchTerms: ["taipei", "tpe", "taiwan"]
  },
  { 
    name: "Kuala Lumpur", 
    code: "KUL", 
    country: "Malaysia", 
    lat: 3.1390, 
    lng: 101.6869,
    searchTerms: ["kuala lumpur", "kul", "malaysia", "kl"]
  },
  { 
    name: "Jakarta", 
    code: "CGK", 
    country: "Indonesia", 
    lat: -6.2088, 
    lng: 106.8456,
    searchTerms: ["jakarta", "cgk", "indonesia"]
  },
  { 
    name: "Manila", 
    code: "MNL", 
    country: "Philippines", 
    lat: 14.5995, 
    lng: 120.9842,
    searchTerms: ["manila", "mnl", "philippines"]
  },
  { 
    name: "Ho Chi Minh City", 
    code: "SGN", 
    country: "Vietnam", 
    lat: 10.8231, 
    lng: 106.6297,
    searchTerms: ["ho chi minh city", "sgn", "vietnam", "saigon"]
  },

  // Additional Middle East & Africa
  { 
    name: "Doha", 
    code: "DOH", 
    country: "Qatar", 
    lat: 25.2854, 
    lng: 51.5310,
    searchTerms: ["doha", "doh", "qatar"]
  },
  { 
    name: "Abu Dhabi", 
    code: "AUH", 
    country: "UAE", 
    lat: 24.4539, 
    lng: 54.3773,
    searchTerms: ["abu dhabi", "auh", "uae", "emirates"]
  },
  { 
    name: "Riyadh", 
    code: "RUH", 
    country: "Saudi Arabia", 
    lat: 24.7136, 
    lng: 46.6753,
    searchTerms: ["riyadh", "ruh", "saudi arabia"]
  },
  { 
    name: "Tel Aviv", 
    code: "TLV", 
    country: "Israel", 
    lat: 32.0853, 
    lng: 34.7818,
    searchTerms: ["tel aviv", "tlv", "israel"]
  },
  { 
    name: "Johannesburg", 
    code: "JNB", 
    country: "South Africa", 
    lat: -26.2041, 
    lng: 28.0473,
    searchTerms: ["johannesburg", "jnb", "south africa", "joburg"]
  },
  { 
    name: "Cape Town", 
    code: "CPT", 
    country: "South Africa", 
    lat: -33.9249, 
    lng: 18.4241,
    searchTerms: ["cape town", "cpt", "south africa"]
  },
  { 
    name: "Casablanca", 
    code: "CMN", 
    country: "Morocco", 
    lat: 33.5731, 
    lng: -7.5898,
    searchTerms: ["casablanca", "cmn", "morocco"]
  },

  // Additional North American Cities
  { 
    name: "Vancouver", 
    code: "YVR", 
    country: "Canada", 
    lat: 49.2827, 
    lng: -123.1207,
    searchTerms: ["vancouver", "yvr", "canada", "british columbia"]
  },
  { 
    name: "Toronto", 
    code: "YYZ", 
    country: "Canada", 
    lat: 43.6532, 
    lng: -79.3832,
    searchTerms: ["toronto", "yyz", "canada", "ontario"]
  },
  { 
    name: "Montreal", 
    code: "YUL", 
    country: "Canada", 
    lat: 45.5017, 
    lng: -73.5673,
    searchTerms: ["montreal", "yul", "canada", "quebec"]
  },
  { 
    name: "Las Vegas", 
    code: "LAS", 
    country: "United States", 
    lat: 36.1699, 
    lng: -115.1398,
    searchTerms: ["las vegas", "las", "vegas", "nevada"]
  },
  { 
    name: "Denver", 
    code: "DEN", 
    country: "United States", 
    lat: 39.7392, 
    lng: -104.9903,
    searchTerms: ["denver", "den", "colorado"]
  },
  { 
    name: "Atlanta", 
    code: "ATL", 
    country: "United States", 
    lat: 33.7490, 
    lng: -84.3880,
    searchTerms: ["atlanta", "atl", "georgia"]
  },
  { 
    name: "Dallas", 
    code: "DFW", 
    country: "United States", 
    lat: 32.7767, 
    lng: -96.7970,
    searchTerms: ["dallas", "dfw", "texas"]
  },
  { 
    name: "Houston", 
    code: "IAH", 
    country: "United States", 
    lat: 29.7604, 
    lng: -95.3698,
    searchTerms: ["houston", "iah", "texas"]
  },

  // Major European Cities
  { 
    name: "Amsterdam", 
    code: "AMS", 
    country: "Netherlands", 
    lat: 52.3676, 
    lng: 4.9041,
    searchTerms: ["amsterdam", "ams", "netherlands", "holland"]
  },
  { 
    name: "Stockholm", 
    code: "ARN", 
    country: "Sweden", 
    lat: 59.3293, 
    lng: 18.0686,
    searchTerms: ["stockholm", "arn", "sweden"]
  },
  { 
    name: "Copenhagen", 
    code: "CPH", 
    country: "Denmark", 
    lat: 55.6761, 
    lng: 12.5683,
    searchTerms: ["copenhagen", "cph", "denmark"]
  },
  { 
    name: "Vienna", 
    code: "VIE", 
    country: "Austria", 
    lat: 48.2082, 
    lng: 16.3738,
    searchTerms: ["vienna", "vie", "austria", "wien"]
  },
  { 
    name: "Prague", 
    code: "PRG", 
    country: "Czech Republic", 
    lat: 50.0755, 
    lng: 14.4378,
    searchTerms: ["prague", "prg", "czech republic", "praha"]
  },
  { 
    name: "Budapest", 
    code: "BUD", 
    country: "Hungary", 
    lat: 47.4979, 
    lng: 19.0402,
    searchTerms: ["budapest", "bud", "hungary"]
  },
  { 
    name: "Warsaw", 
    code: "WAW", 
    country: "Poland", 
    lat: 52.2297, 
    lng: 21.0122,
    searchTerms: ["warsaw", "waw", "poland", "warszawa"]
  },
  { 
    name: "Helsinki", 
    code: "HEL", 
    country: "Finland", 
    lat: 60.1699, 
    lng: 24.9384,
    searchTerms: ["helsinki", "hel", "finland"]
  },
  { 
    name: "Oslo", 
    code: "OSL", 
    country: "Norway", 
    lat: 59.9139, 
    lng: 10.7522,
    searchTerms: ["oslo", "osl", "norway"]
  },
  { 
    name: "Brussels", 
    code: "BRU", 
    country: "Belgium", 
    lat: 50.8503, 
    lng: 4.3517,
    searchTerms: ["brussels", "bru", "belgium", "bruxelles"]
  },

  // Major Asian Cities
  { 
    name: "Bangkok", 
    code: "BKK", 
    country: "Thailand", 
    lat: 13.7563, 
    lng: 100.5018,
    searchTerms: ["bangkok", "bkk", "thailand"]
  },
  { 
    name: "Kuala Lumpur", 
    code: "KUL", 
    country: "Malaysia", 
    lat: 3.1390, 
    lng: 101.6869,
    searchTerms: ["kuala lumpur", "kul", "malaysia", "kl"]
  },
  { 
    name: "Jakarta", 
    code: "CGK", 
    country: "Indonesia", 
    lat: -6.2088, 
    lng: 106.8456,
    searchTerms: ["jakarta", "cgk", "indonesia"]
  },
  { 
    name: "Manila", 
    code: "MNL", 
    country: "Philippines", 
    lat: 14.5995, 
    lng: 120.9842,
    searchTerms: ["manila", "mnl", "philippines"]
  },
  { 
    name: "Seoul", 
    code: "ICN", 
    country: "South Korea", 
    lat: 37.5665, 
    lng: 126.9780,
    searchTerms: ["seoul", "icn", "south korea", "korea"]
  },
  { 
    name: "Taipei", 
    code: "TPE", 
    country: "Taiwan", 
    lat: 25.0330, 
    lng: 121.5654,
    searchTerms: ["taipei", "tpe", "taiwan"]
  },
  { 
    name: "Ho Chi Minh City", 
    code: "SGN", 
    country: "Vietnam", 
    lat: 10.8231, 
    lng: 106.6297,
    searchTerms: ["ho chi minh city", "sgn", "saigon", "vietnam"]
  },

  // Middle East & Africa
  { 
    name: "Dubai", 
    code: "DXB", 
    country: "UAE", 
    lat: 25.2532, 
    lng: 55.3657,
    searchTerms: ["dubai", "dxb", "uae", "emirates"]
  },
  { 
    name: "Doha", 
    code: "DOH", 
    country: "Qatar", 
    lat: 25.2854, 
    lng: 51.5310,
    searchTerms: ["doha", "doh", "qatar"]
  },
  { 
    name: "Abu Dhabi", 
    code: "AUH", 
    country: "UAE", 
    lat: 24.4539, 
    lng: 54.3773,
    searchTerms: ["abu dhabi", "auh", "uae", "emirates"]
  },
  { 
    name: "Riyadh", 
    code: "RUH", 
    country: "Saudi Arabia", 
    lat: 24.7136, 
    lng: 46.6753,
    searchTerms: ["riyadh", "ruh", "saudi arabia", "ksa"]
  },
  { 
    name: "Tel Aviv", 
    code: "TLV", 
    country: "Israel", 
    lat: 32.0853, 
    lng: 34.7818,
    searchTerms: ["tel aviv", "tlv", "israel"]
  },
  { 
    name: "Cape Town", 
    code: "CPT", 
    country: "South Africa", 
    lat: -33.9249, 
    lng: 18.4241,
    searchTerms: ["cape town", "cpt", "south africa"]
  },
  { 
    name: "Johannesburg", 
    code: "JNB", 
    country: "South Africa", 
    lat: -26.2041, 
    lng: 28.0473,
    searchTerms: ["johannesburg", "jnb", "south africa", "joburg"]
  },
  { 
    name: "Cairo", 
    code: "CAI", 
    country: "Egypt", 
    lat: 30.0444, 
    lng: 31.2357,
    searchTerms: ["cairo", "cai", "egypt"]
  },
  { 
    name: "Casablanca", 
    code: "CMN", 
    country: "Morocco", 
    lat: 33.5731, 
    lng: -7.5898,
    searchTerms: ["casablanca", "cmn", "morocco"]
  },

  // South America
  { 
    name: "São Paulo", 
    code: "GRU", 
    country: "Brazil", 
    lat: -23.5558, 
    lng: -46.6396,
    searchTerms: ["sao paulo", "gru", "brazil", "são paulo"]
  },
  { 
    name: "Rio de Janeiro", 
    code: "GIG", 
    country: "Brazil", 
    lat: -22.9068, 
    lng: -43.1729,
    searchTerms: ["rio de janeiro", "gig", "brazil", "rio"]
  },
  { 
    name: "Buenos Aires", 
    code: "EZE", 
    country: "Argentina", 
    lat: -34.6118, 
    lng: -58.3960,
    searchTerms: ["buenos aires", "eze", "argentina"]
  },
  { 
    name: "Santiago", 
    code: "SCL", 
    country: "Chile", 
    lat: -33.4489, 
    lng: -70.6693,
    searchTerms: ["santiago", "scl", "chile"]
  },
  { 
    name: "Lima", 
    code: "LIM", 
    country: "Peru", 
    lat: -12.0464, 
    lng: -77.0428,
    searchTerms: ["lima", "lim", "peru"]
  },
  { 
    name: "Bogotá", 
    code: "BOG", 
    country: "Colombia", 
    lat: 4.7110, 
    lng: -74.0721,
    searchTerms: ["bogota", "bog", "colombia", "bogotá"]
  },

  // Additional North American Cities
  { 
    name: "Vancouver", 
    code: "YVR", 
    country: "Canada", 
    lat: 49.2827, 
    lng: -123.1207,
    searchTerms: ["vancouver", "yvr", "canada"]
  },
  { 
    name: "Montreal", 
    code: "YUL", 
    country: "Canada", 
    lat: 45.5017, 
    lng: -73.5673,
    searchTerms: ["montreal", "yul", "canada", "montréal"]
  },
  { 
    name: "Mexico City", 
    code: "MEX", 
    country: "Mexico", 
    lat: 19.4326, 
    lng: -99.1332,
    searchTerms: ["mexico city", "mex", "mexico", "cdmx"]
  },
  { 
    name: "Cancún", 
    code: "CUN", 
    country: "Mexico", 
    lat: 21.1619, 
    lng: -86.8515,
    searchTerms: ["cancun", "cun", "mexico", "cancún"]
  }
];

export function fuzzySearchCities(query: string): CityData[] {
  if (!query || query.length < 2) return [];

  const normalizedQuery = query.toLowerCase().trim();

  const exactMatches = cities.filter((city) =>
    city.name.toLowerCase() === normalizedQuery ||
    city.code.toLowerCase() === normalizedQuery ||
    city.searchTerms.some((term) => term === normalizedQuery),
  );

  const partialMatches = cities.filter((city) =>
    !exactMatches.includes(city) &&
    (city.name.toLowerCase().includes(normalizedQuery) ||
      city.code.toLowerCase().includes(normalizedQuery) ||
      city.searchTerms.some((term) => term.includes(normalizedQuery))),
  );

  const fuzzyMatches = cities.filter((city) => {
    if (exactMatches.includes(city) || partialMatches.includes(city)) return false;
    return city.searchTerms.some((term) => {
      const distance = calculateSimpleDistance(normalizedQuery, term);
      return distance <= Math.min(2, Math.floor(term.length * 0.3));
    });
  });

  return [...exactMatches, ...partialMatches, ...fuzzyMatches].slice(0, 8);
}

function calculateSimpleDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix: number[][] = [];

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
          matrix[i - 1][j] + 1,
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

export function findCityByNameOrCode(input: string): CityData | null {
  const normalized = input.toLowerCase().trim();
  const exact = cities.find(
    (c) => c.name.toLowerCase() === normalized || c.code.toLowerCase() === normalized,
  );
  if (exact) return exact;

  const byTerm = cities.find(
    (c) =>
      c.searchTerms.some((t) => t === normalized || t.includes(normalized)) ||
      c.name.toLowerCase().includes(normalized) ||
      normalized.includes(c.name.toLowerCase()) ||
      c.code.toLowerCase().includes(normalized) ||
      normalized.includes(c.code.toLowerCase()),
  );
  return byTerm || null;
}
