import { useJsApiLoader } from "@react-google-maps/api";
import { useEffect, useState } from "react";

export type GoogleMapsStatus = "loading" | "ready" | "unavailable";

declare global {
  interface Window {
    /** Called by Google Maps when it rejects the API key. */
    gm_authFailure?: () => void;
  }
}

const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

function useKeyRejection(): boolean {
  const [isRejected, setIsRejected] = useState(false);

  useEffect(() => {
    window.gm_authFailure = () => setIsRejected(true);
    return () => {
      delete window.gm_authFailure;
    };
  }, []);

  return isRejected;
}

function useGoogleMapsWithKey(): GoogleMapsStatus {
  const isRejected = useKeyRejection();
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    language: "pt-BR",
    region: "BR",
  });

  if (isRejected || loadError) return "unavailable";
  return isLoaded ? "ready" : "loading";
}

/** Without a key the rest of the application still works, so skip the script. */
export const useGoogleMaps: () => GoogleMapsStatus = apiKey
  ? useGoogleMapsWithKey
  : () => "unavailable";
