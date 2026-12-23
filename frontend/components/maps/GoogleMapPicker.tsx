
"use client";

import { useEffect, useRef, useState } from "react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

export interface LocationSelection {
  address: string;
  latitude: number;
  longitude: number;
}

interface GoogleMapPickerProps {
  label?: string;
  placeholder?: string;
  value?: LocationSelection | null;
  onChange: (location: LocationSelection) => void;
}

let googleMapsPromise: Promise<void> | null = null;

function loadGoogleMaps(): Promise<void> {
  if (googleMapsPromise) return googleMapsPromise;

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return Promise.reject(
      new Error("Google Maps API key is missing. Check your .env.local file.")
    );
  }

  setOptions({
    key: apiKey,
    v: "weekly",
    language: "en",
    region: "IN",
  });

  googleMapsPromise = Promise.all([
    importLibrary("maps"),
    importLibrary("places"),
  ]).then(() => undefined);

  return googleMapsPromise;
}

export default function GoogleMapPicker({
  label = "Select location",
  placeholder = "Search for a location...",
  value,
  onChange,
}: GoogleMapPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const onChangeRef = useRef(onChange);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAddress, setSelectedAddress] = useState(
    value?.address || ""
  );

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    let autocompleteListener: google.maps.MapsEventListener | null = null;
    let mapClickListener: google.maps.MapsEventListener | null = null;

    async function initializeMap() {
      try {
        await loadGoogleMaps();

        if (cancelled || !mapRef.current || !inputRef.current) return;

        const { Map } = (await importLibrary("maps")) as google.maps.MapsLibrary;
        const { Autocomplete } = (await importLibrary(
          "places"
        )) as google.maps.PlacesLibrary;

        const initialPosition = value
          ? { lat: value.latitude, lng: value.longitude }
          : { lat: 19.076, lng: 72.8777 };

        const map = new Map(mapRef.current, {
          center: initialPosition,
          zoom: value ? 15 : 11,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          clickableIcons: false,
        });

        mapInstanceRef.current = map;

        const marker = new google.maps.Marker({
          map,
          position: value
            ? { lat: value.latitude, lng: value.longitude }
            : undefined,
          draggable: true,
        });

        markerRef.current = marker;

        const autocomplete = new Autocomplete(inputRef.current, {
          fields: ["formatted_address", "geometry", "name"],
          componentRestrictions: { country: "in" },
        });

        const selectLocation = (
          position: google.maps.LatLng,
          address: string
        ) => {
          const latitude = position.lat();
          const longitude = position.lng();

          marker.setPosition({ lat: latitude, lng: longitude });
          map.setCenter({ lat: latitude, lng: longitude });
          map.setZoom(16);

          setSelectedAddress(address);

          onChangeRef.current({
            address,
            latitude,
            longitude,
          });
        };

        autocompleteListener = autocomplete.addListener(
          "place_changed",
          () => {
            const place = autocomplete.getPlace();

            if (!place.geometry?.location) {
              setError("Please select a valid location from the suggestions.");
              return;
            }

            setError("");

            selectLocation(
              place.geometry.location,
              place.formatted_address || place.name || "Selected location"
            );
          }
        );

        mapClickListener = map.addListener(
          "click",
          async (event: google.maps.MapMouseEvent) => {
            if (!event.latLng) return;

            setError("");

            const geocoder = new google.maps.Geocoder();

            try {
              const result = await geocoder.geocode({
                location: event.latLng,
              });

              const address =
                result.results[0]?.formatted_address || "Pinned location";

              selectLocation(event.latLng!, address);
            } catch {
              selectLocation(event.latLng!, "Pinned location");
            }
          }
        );

        marker.addListener("dragend", async () => {
          const position = marker.getPosition();
          if (!position) return;

          const geocoder = new google.maps.Geocoder();

          try {
            const result = await geocoder.geocode({
              location: position,
            });

            const address =
              result.results[0]?.formatted_address || "Pinned location";

            selectLocation(position, address);
          } catch {
            selectLocation(position, "Pinned location");
          }
        });

        if (!cancelled) {
          setLoading(false);
        }
      } catch (err) {
        if (cancelled) return;

        setLoading(false);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load Google Maps."
        );
      }
    }

    initializeMap();

    return () => {
      cancelled = true;
      autocompleteListener?.remove();
      mapClickListener?.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!value) return;

    setSelectedAddress(value.address);

    const position = {
      lat: value.latitude,
      lng: value.longitude,
    };

    markerRef.current?.setPosition(position);
    mapInstanceRef.current?.setCenter(position);
  }, [value]);

  return (
    <div style={{ width: "100%" }}>
      <label
        style={{
          display: "block",
          fontWeight: 600,
          marginBottom: 8,
        }}
      >
        {label}
      </label>

      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        defaultValue={value?.address || ""}
        autoComplete="off"
        style={{
          width: "100%",
          padding: "12px 14px",
          border: "1px solid #d1d5db",
          borderRadius: 8,
          fontSize: 15,
          marginBottom: 10,
          boxSizing: "border-box",
        }}
      />

      {loading && (
        <p style={{ fontSize: 14, color: "#6b7280" }}>
          Loading Google Map...
        </p>
      )}

      {error && (
        <p
          role="alert"
          style={{ color: "#dc2626", fontSize: 13, marginBottom: 8 }}
        >
          {error}
        </p>
      )}

      <div
        ref={mapRef}
        style={{
          width: "100%",
          height: 320,
          borderRadius: 10,
          border: "1px solid #d1d5db",
          background: "#f3f4f6",
        }}
      />

      <p style={{ fontSize: 13, color: "#6b7280", marginTop: 10 }}>
        Search and select a suggestion, click on the map, or drag the pin
        to choose your location.
      </p>

      {selectedAddress && (
        <div
          style={{
            marginTop: 10,
            padding: 12,
            borderRadius: 8,
            background: "#f0fdf4",
            color: "#166534",
            fontSize: 14,
          }}
        >
          <strong>Selected location:</strong>
          <p style={{ margin: "5px 0 0" }}>{selectedAddress}</p>
          {value && (
            <small>
              {value.latitude.toFixed(6)}, {value.longitude.toFixed(6)}
            </small>
          )}
        </div>
      )}
    </div>
  );
}
