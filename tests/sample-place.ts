import type { Place } from "@/features/places/types";

export function samplePlace(overrides: Partial<Place> = {}): Place {
  return {
    id: "1",
    category: "restaurants",
    name: "Los Italians",
    coordinates: { lat: -19.93, lng: -43.93 },
    imageUrl: null,
    rating: 5,
    reviewCount: 7,
    address: "Rua de Exemplo, 100",
    phone: "+55 31 0000-0000",
    tripadvisorUrl: null,
    websiteUrl: null,
    ...overrides,
  };
}
