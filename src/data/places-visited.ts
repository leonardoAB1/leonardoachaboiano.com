// Places Leonardo has been to, shown as yellow dots on the CV globe and as the
// "Places I've been" country line. Deliberately without dates: the point is
// where, not when. The places he lived (Santa Cruz, Kamloops, Stafa, Basel)
// are career markers in timeline.ts and are not repeated here.
//
// Names stay as written in every language; only the country is translated,
// through Intl.DisplayNames with the ISO 3166 code.

export interface VisitedPlace {
  name: string;
  country: string; // ISO 3166-1 alpha-2
  coordinates: [number, number]; // [lat_deg, lng_deg]
}

export const visitedPlaces: VisitedPlace[] = [
  // Bolivia
  { name: "La Paz", country: "BO", coordinates: [-16.4897, -68.1193] },
  { name: "Sucre", country: "BO", coordinates: [-19.0196, -65.2619] },
  { name: "Potosí", country: "BO", coordinates: [-19.5836, -65.7531] },
  { name: "Uyuni", country: "BO", coordinates: [-20.46, -66.825] },
  // Argentina, Chile
  { name: "Buenos Aires", country: "AR", coordinates: [-34.6037, -58.3816] },
  { name: "Bariloche", country: "AR", coordinates: [-41.1335, -71.3103] },
  { name: "Santiago", country: "CL", coordinates: [-33.4489, -70.6693] },
  // Brazil
  { name: "São Paulo", country: "BR", coordinates: [-23.5505, -46.6333] },
  { name: "Natal", country: "BR", coordinates: [-5.7945, -35.211] },
  { name: "Recife", country: "BR", coordinates: [-8.0476, -34.877] },
  // Colombia, Panama
  { name: "Bogotá", country: "CO", coordinates: [4.711, -74.0721] },
  { name: "Cartagena", country: "CO", coordinates: [10.391, -75.4794] },
  { name: "Panama City", country: "PA", coordinates: [8.9824, -79.5199] },
  // Canada
  { name: "Vancouver", country: "CA", coordinates: [49.2827, -123.1207] },
  { name: "Toronto", country: "CA", coordinates: [43.6532, -79.3832] },
  { name: "Kelowna", country: "CA", coordinates: [49.888, -119.496] },
  { name: "Penticton", country: "CA", coordinates: [49.4991, -119.5937] },
  { name: "Vernon", country: "CA", coordinates: [50.2671, -119.272] },
  { name: "Revelstoke", country: "CA", coordinates: [50.9981, -118.1957] },
  { name: "Silver Star", country: "CA", coordinates: [50.3592, -119.0606] },
  { name: "Sun Peaks", country: "CA", coordinates: [50.8826, -119.8888] },
  { name: "Shuswap Lake", country: "CA", coordinates: [50.95, -119.2] },
  { name: "Lillooet", country: "CA", coordinates: [50.6866, -121.9384] },
  { name: "Abbotsford", country: "CA", coordinates: [49.0504, -122.3045] },
  {
    name: "Harrison Hot Springs",
    country: "CA",
    coordinates: [49.3014, -121.7848],
  },
  // United States
  { name: "Phoenix", country: "US", coordinates: [33.4484, -112.074] },
  { name: "Flagstaff", country: "US", coordinates: [35.1983, -111.6513] },
  { name: "Grand Canyon", country: "US", coordinates: [36.0544, -112.1401] },
  { name: "Yakima", country: "US", coordinates: [46.6021, -120.5059] },
  { name: "Wenatchee", country: "US", coordinates: [47.4235, -120.3103] },
  { name: "Omak", country: "US", coordinates: [48.411, -119.5276] },
  { name: "Miami", country: "US", coordinates: [25.7617, -80.1918] },
  // Iberia, United Kingdom, Netherlands
  { name: "Madrid", country: "ES", coordinates: [40.4168, -3.7038] },
  { name: "Lisbon", country: "PT", coordinates: [38.7223, -9.1393] },
  { name: "London", country: "GB", coordinates: [51.5072, -0.1276] },
  { name: "Amsterdam", country: "NL", coordinates: [52.3676, 4.9041] },
  // Italy
  { name: "Rome", country: "IT", coordinates: [41.9028, 12.4964] },
  { name: "Florence", country: "IT", coordinates: [43.7696, 11.2558] },
  { name: "Pisa", country: "IT", coordinates: [43.7228, 10.4017] },
  { name: "Bologna", country: "IT", coordinates: [44.4949, 11.3426] },
  { name: "Venice", country: "IT", coordinates: [45.4408, 12.3155] },
  { name: "Treviso", country: "IT", coordinates: [45.6669, 12.243] },
  { name: "Milan", country: "IT", coordinates: [45.4642, 9.19] },
  { name: "Como", country: "IT", coordinates: [45.8081, 9.0852] },
  { name: "Bergamo", country: "IT", coordinates: [45.6983, 9.6773] },
  { name: "Genoa", country: "IT", coordinates: [44.4056, 8.9463] },
  // France
  { name: "Paris", country: "FR", coordinates: [48.8566, 2.3522] },
  { name: "Strasbourg", country: "FR", coordinates: [48.5734, 7.7521] },
  { name: "Mulhouse", country: "FR", coordinates: [47.7508, 7.3359] },
  // Switzerland: towns only, not every day-trip spot
  { name: "Geneva", country: "CH", coordinates: [46.2044, 6.1432] },
  { name: "Lausanne", country: "CH", coordinates: [46.5197, 6.6323] },
  { name: "Bern", country: "CH", coordinates: [46.948, 7.4474] },
  { name: "Thun", country: "CH", coordinates: [46.758, 7.628] },
  { name: "Interlaken", country: "CH", coordinates: [46.6863, 7.8632] },
  { name: "Lucerne", country: "CH", coordinates: [47.0502, 8.3093] },
  { name: "Zurich", country: "CH", coordinates: [47.3769, 8.5417] },
  { name: "Chur", country: "CH", coordinates: [46.8508, 9.532] },
  { name: "Lugano", country: "CH", coordinates: [46.0037, 8.9511] },
  // Germany
  { name: "Frankfurt", country: "DE", coordinates: [50.1109, 8.6821] },
  { name: "Heidelberg", country: "DE", coordinates: [49.3988, 8.6724] },
  { name: "Munich", country: "DE", coordinates: [48.1351, 11.582] },
  { name: "Leipzig", country: "DE", coordinates: [51.3397, 12.3731] },
  { name: "Dresden", country: "DE", coordinates: [51.0504, 13.7373] },
  { name: "Berlin", country: "DE", coordinates: [52.52, 13.405] },
  // Austria
  { name: "Vienna", country: "AT", coordinates: [48.2082, 16.3738] },
  { name: "Salzburg", country: "AT", coordinates: [47.8095, 13.055] },
  { name: "Innsbruck", country: "AT", coordinates: [47.2692, 11.4041] },
  { name: "Graz", country: "AT", coordinates: [47.0707, 15.4395] },
  { name: "Bregenz", country: "AT", coordinates: [47.5031, 9.7471] },
  // Rest of Europe
  { name: "Bratislava", country: "SK", coordinates: [48.1486, 17.1077] },
  { name: "Kraków", country: "PL", coordinates: [50.0647, 19.945] },
  { name: "Dubrovnik", country: "HR", coordinates: [42.6507, 18.0944] },
  { name: "Oslo", country: "NO", coordinates: [59.9139, 10.7522] },
];

// Every country with at least one visited place, plus the countries he lived
// in (all of which also have visited places). Order is irrelevant: the CV page
// sorts the translated names per language.
export const visitedCountries: string[] = Array.from(
  new Set(visitedPlaces.map((place) => place.country)),
);
