// Plane routes Leonardo has flown, drawn as yellow arcs on the CV globe,
// airport to airport. Deliberately without dates or flight numbers. A route
// flown more than once, in either direction, is listed once.

// Airport coordinates by IATA code: [lat_deg, lng_deg]
export const airports: Record<string, [number, number]> = {
  AEP: [-34.5592, -58.4156], // Buenos Aires Aeroparque
  AMS: [52.3105, 4.7683], // Amsterdam
  BOG: [4.7016, -74.1469], // Bogotá
  BRC: [-41.1512, -71.1578], // Bariloche
  BSL: [47.5896, 7.5299], // Basel-Mulhouse
  BTS: [48.1702, 17.2127], // Bratislava
  CDG: [49.0097, 2.5479], // Paris Charles de Gaulle
  CTG: [10.4424, -75.513], // Cartagena
  DBV: [42.5614, 18.2682], // Dubrovnik
  EZE: [-34.8222, -58.5358], // Buenos Aires Ezeiza
  FCO: [41.8003, 12.2389], // Rome Fiumicino
  GRU: [-23.4356, -46.4731], // São Paulo Guarulhos
  GVA: [46.2381, 6.109], // Geneva
  KRK: [50.0777, 19.7848], // Kraków
  LHR: [51.47, -0.4543], // London Heathrow
  LIS: [38.7742, -9.1342], // Lisbon
  LPB: [-16.5133, -68.1923], // La Paz El Alto
  MAD: [40.4719, -3.5626], // Madrid Barajas
  MIA: [25.7959, -80.287], // Miami
  MXP: [45.6306, 8.7281], // Milan Malpensa
  NAT: [-5.7681, -35.3761], // Natal
  OSL: [60.1976, 11.1004], // Oslo Gardermoen
  PHX: [33.4373, -112.0078], // Phoenix
  PTY: [9.0714, -79.3835], // Panama Tocumen
  REC: [-8.1265, -34.9236], // Recife
  SCL: [-33.393, -70.7858], // Santiago
  SRE: [-19.2468, -65.1495], // Sucre Alcantarí
  VVI: [-17.6448, -63.1354], // Santa Cruz Viru Viru
  YKA: [50.7022, -120.444], // Kamloops
  YVR: [49.1967, -123.1815], // Vancouver
  YYZ: [43.6777, -79.6248], // Toronto Pearson
  ZRH: [47.4582, 8.5555], // Zurich
};

export const flightRoutes: [string, string][] = [
  // South America
  ["VVI", "AEP"],
  ["VVI", "EZE"],
  ["VVI", "LPB"],
  ["VVI", "SRE"],
  ["VVI", "BRC"],
  ["BRC", "AEP"],
  ["VVI", "NAT"],
  ["REC", "VVI"],
  ["VVI", "PTY"],
  ["PTY", "CTG"],
  ["VVI", "BOG"],
  ["GRU", "VVI"],
  // North America
  ["EZE", "YYZ"],
  ["YYZ", "YVR"],
  ["YVR", "YKA"],
  ["YVR", "PHX"],
  ["YYZ", "SCL"],
  ["SCL", "EZE"],
  ["LIS", "MIA"],
  ["MIA", "PTY"],
  // Across the Atlantic
  ["VVI", "MAD"],
  ["MAD", "BOG"],
  ["MAD", "GRU"],
  // Europe
  ["MAD", "FCO"],
  ["MAD", "ZRH"],
  ["MAD", "LHR"],
  ["LHR", "BSL"],
  ["MXP", "CDG"],
  ["CDG", "MAD"],
  ["BSL", "KRK"],
  ["ZRH", "AMS"],
  ["AMS", "OSL"],
  ["OSL", "BTS"],
  ["BTS", "BSL"],
  ["BSL", "DBV"],
  ["GVA", "LIS"],
];
