import type { PlaceCategory } from "@/features/places/types";

import type { ApiFailureCode } from "./api-client";

const integer = new Intl.NumberFormat("pt-BR");
const oneDecimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const time = new Intl.DateTimeFormat("pt-BR", { timeStyle: "short" });
const pluralRules = new Intl.PluralRules("pt-BR");

function count(value: number, singular: string, plural: string): string {
  // CLDR has "one", "many" and "other" for Portuguese; 0 also resolves to "one".
  const isSingular = value !== 0 && pluralRules.select(value) === "one";
  return `${integer.format(value)} ${isSingular ? singular : plural}`;
}

const TRY_LATER = "O serviço está indisponível. Tente novamente em instantes.";
const UNEXPECTED = "Algo deu errado. Tente novamente.";

/** Every text of the interface, except the legal pages. */
export const messages = {
  app: { name: "Travel Advisor", tagline: "Explore novos lugares" },
  destination: {
    label: "Buscar destino",
    placeholder: "Digite uma cidade",
    loading: "Buscando destinos…",
    empty: "Nenhum destino encontrado.",
    failed: "Não foi possível buscar destinos.",
  },
  category: {
    restaurants: "Restaurantes",
    attractions: "Atrações",
    hotels: "Hotéis",
  } satisfies Record<PlaceCategory, string>,
  filters: {
    category: "Tipo",
    rating: "Avaliação",
    anyRating: "Todas",
    minRating: (value: number) => `${oneDecimal.format(value)} ou mais`,
    clearRating: "Limpar filtro",
  },
  rating: {
    missing: "Sem nota",
    value: (value: number, max: number) =>
      `Nota ${oneDecimal.format(value)} de ${max}`,
  },
  image: { unavailable: (alt: string) => `${alt} (imagem indisponível)` },
  place: {
    photo: (name: string) => `Foto de ${name}`,
    reviews: (value: number) => count(value, "avaliação", "avaliações"),
    address: "Endereço:",
    phone: "Telefone:",
    tripadvisor: "Tripadvisor",
    website: "Website",
    opensInNewTab: (name: string) => `de ${name} (abre em nova aba)`,
  },
  places: {
    loading: "Carregando lugares…",
    found: (value: number) => count(value, "lugar", "lugares"),
    empty: "Nenhum lugar nesta área.",
    emptyFilter: "Nenhum lugar com essa avaliação.",
    retry: "Tentar novamente",
  },
  weather: {
    title: (city: string) => `Clima em ${city}`,
    // Adding zero turns -0 into 0.
    temperature: (celsius: number) => `${Math.round(celsius) + 0} °C`,
    observedAt: (iso: string) => `Atualizado às ${time.format(new Date(iso))}`,
    unavailable: "Clima indisponível.",
  },
  legal: {
    title: "Informações legais",
    privacy: "Privacidade",
    terms: "Termos de uso",
  },
  view: { showMap: "Ver mapa", showList: "Ver lista" },
  map: {
    title: "Mapa",
    unavailable: "Não foi possível carregar o mapa.",
    reload: "Recarregar página",
    searchArea: "Buscar nesta área",
    zoomIn: "Aproxime o mapa para ver os lugares.",
    /** Texts of the map library, by its own keys. */
    controls: {
      "Map.Title": "Mapa interativo",
      "NavigationControl.ZoomIn": "Aproximar",
      "NavigationControl.ZoomOut": "Afastar",
      "AttributionControl.ToggleAttribution": "Mostrar ou ocultar os créditos",
    },
  },
  error: {
    INVALID_PARAMS: UNEXPECTED,
    INTERNAL_ERROR: UNEXPECTED,
    UPSTREAM_ERROR: TRY_LATER,
    UPSTREAM_TIMEOUT: "A busca demorou demais. Tente novamente.",
    QUOTA_EXCEEDED: "O limite de consultas foi atingido. Tente mais tarde.",
    RATE_LIMITED: "Muitas buscas em pouco tempo. Aguarde um instante.",
    NETWORK_ERROR: "Sem conexão. Verifique sua internet e tente novamente.",
  } satisfies Record<ApiFailureCode, string>,
};
