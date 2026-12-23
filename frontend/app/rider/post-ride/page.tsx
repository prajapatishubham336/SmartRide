"use client";

import { useEffect, useState } from "react";
import { apiRequest, getArray } from "../_components/api";
import styles from "./page.module.css";

declare global {
  interface Window {
    google?: any;
    initSmartRideMap?: () => void;
  }
}

type RideForm = {
  origin: string;
  destination: string;
  departure_time: string;
  vehicle_id: string;
  vehicle_type: string;
  available_seats: string;
  fare_per_seat: string;
  route_description: string;
};

const initialForm: RideForm = {
  origin: "",
  destination: "",
  departure_time: "",
  vehicle_id: "",
  vehicle_type: "bike",
  available_seats: "1",
  fare_per_seat: "",
  route_description: "",
};

export default function PostRidePage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [form, setForm] = useState<RideForm>(initialForm);
  const [mapReady, setMapReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    apiRequest("/api/v1/vehicles/my")
      .then(getArray)
      .then(setVehicles)
      .catch(() => setVehicles([]));

    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!key) return;

    if (window.google?.maps?.places) {
      setMapReady(true);
      return;
    }

    const existingScript = document.querySelector(
      'script[data-smartride-google-maps="true"]',
    );

    if (existingScript) return;

    const script = document.createElement("script");
    script.dataset.smartrideGoogleMaps = "true";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setMapReady(true);
    script.onerror = () => setError("Google Maps could not be loaded.");
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!mapReady || !window.google?.maps?.places) return;

    ["origin", "destination"].forEach((fieldId) => {
      const input = document.getElementById(fieldId) as HTMLInputElement | null;

      if (!input || input.dataset.autocompleteReady) return;

      new window.google.maps.places.Autocomplete(input, {
        fields: ["formatted_address", "geometry", "name"],
      });
      input.dataset.autocompleteReady = "true";
    });
  }, [mapReady]);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleVehicleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const selectedId = event.target.value;
    const selectedVehicle = vehicles.find(
      (vehicle) =>
        String(vehicle.id || vehicle.vehicle_id) === selectedId,
    );

    setForm((current) => ({
      ...current,
      vehicle_id: selectedId,
      vehicle_type: selectedVehicle?.vehicle_type || current.vehicle_type,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        origin: form.origin,
        destination: form.destination,
        departure_time: new Date(form.departure_time).toISOString(),
        vehicle_id: form.vehicle_id || undefined,
        vehicle_type: form.vehicle_type,
        available_seats: Number(form.available_seats),
        fare_per_seat: Number(form.fare_per_seat),
        route_description: form.route_description || undefined,
      };

      await apiRequest("/api/v1/rides/", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setMessage("Ride published successfully.");
      setForm(initialForm);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Post a Ride</h1>
          <p className={styles.muted}>
            Publish your daily route so passengers travelling along it can
            find your ride.
          </p>
        </div>
      </header>

      <section className={styles.card}>
        <form className={styles.formGrid} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="origin">Origin</label>
            <input
              id="origin"
              name="origin"
              value={form.origin}
              onChange={handleChange}
              placeholder="Starting location"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="destination">Destination</label>
            <input
              id="destination"
              name="destination"
              value={form.destination}
              onChange={handleChange}
              placeholder="Destination location"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="departure_time">Departure date & time</label>
            <input
              id="departure_time"
              name="departure_time"
              type="datetime-local"
              min={new Date().toISOString().slice(0, 16)}
              value={form.departure_time}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="vehicle_id">Registered vehicle</label>
            <select
              id="vehicle_id"
              name="vehicle_id"
              value={form.vehicle_id}
              onChange={handleVehicleChange}
            >
              <option value="">Choose a vehicle (optional)</option>
              {vehicles.map((vehicle, index) => (
                <option
                  key={vehicle.id || vehicle.vehicle_id || index}
                  value={vehicle.id || vehicle.vehicle_id}
                >
                  {vehicle.manufacturer} {vehicle.model} ·{" "}
                  {vehicle.registration_number}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="vehicle_type">Vehicle type</label>
            <select
              id="vehicle_type"
              name="vehicle_type"
              value={form.vehicle_type}
              onChange={handleChange}
            >
              <option value="bike">Bike</option>
              <option value="auto">Auto</option>
              <option value="four_wheeler">4 wheelers</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="available_seats">Available passenger seats</label>
            <input
              id="available_seats"
              name="available_seats"
              type="number"
              min="1"
              max="8"
              value={form.available_seats}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="fare_per_seat">Fare per passenger (₹)</label>
            <input
              id="fare_per_seat"
              name="fare_per_seat"
              type="number"
              min="0"
              step="0.01"
              value={form.fare_per_seat}
              onChange={handleChange}
              placeholder="e.g. 50"
              required
            />
          </div>

          <div className={`${styles.field} ${styles.full}`}>
            <label htmlFor="route_description">Route details / stops</label>
            <textarea
              id="route_description"
              name="route_description"
              value={form.route_description}
              onChange={handleChange}
              placeholder="Add important stops or route details"
            />
          </div>

          <div className={`${styles.notice} ${styles.full} ${styles.mapNotice}`}>
            {mapReady
              ? "Google Maps Places is ready. Start typing to select a suggested location."
              : "Google Maps will load when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is configured. Locations can also be entered manually."}
          </div>

          <div className={styles.full}>
            <button className={styles.button} disabled={loading}>
              {loading ? "Publishing..." : "Publish Ride"}
            </button>
          </div>
        </form>

        {error && (
          <div className={`${styles.notice} ${styles.error}`}>{error}</div>
        )}
        {message && (
          <div className={`${styles.notice} ${styles.success}`}>
            {message}
          </div>
        )}
      </section>
    </div>
  );
}
