"use client";

import { useEffect, useState } from "react";
import { apiRequest, getArray } from "../_components/api";
import styles from "./page.module.css";

type VehicleForm = {
  vehicle_type: string;
  registration_number: string;
  manufacturer: string;
  model: string;
  color: string;
  seat_capacity: string;
};

const initialForm: VehicleForm = {
  vehicle_type: "bike",
  registration_number: "",
  manufacturer: "",
  model: "",
  color: "",
  seat_capacity: "1",
};

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [form, setForm] = useState<VehicleForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadVehicles() {
    setLoading(true);
    try {
      const result = await apiRequest("/api/v1/vehicles/my");
      setVehicles(getArray(result));
      setError("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVehicles();
  }, []);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await apiRequest("/api/v1/vehicles/", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          seat_capacity: Number(form.seat_capacity),
        }),
      });
      setMessage("Vehicle added successfully.");
      setForm(initialForm);
      await loadVehicles();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>My Vehicles</h1>
          <p className={styles.muted}>
            Add and manage the vehicles you use for SmartRide.
          </p>
        </div>
        <span className={styles.badge}>{vehicles.length} vehicles</span>
      </header>

      <section className={`${styles.card} ${styles.vehicleForm}`}>
        <h2 className={styles.sectionTitle}>Add a vehicle</h2>
        <p className={styles.sectionSub}>
          Enter your vehicle registration and details.
        </p>

        <form className={styles.formGrid} onSubmit={handleSubmit}>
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
            <label htmlFor="registration_number">Registration number</label>
            <input
              id="registration_number"
              name="registration_number"
              value={form.registration_number}
              onChange={handleChange}
              placeholder="MH04AB1234"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="manufacturer">Manufacturer</label>
            <input
              id="manufacturer"
              name="manufacturer"
              value={form.manufacturer}
              onChange={handleChange}
              placeholder="Honda"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="model">Model</label>
            <input
              id="model"
              name="model"
              value={form.model}
              onChange={handleChange}
              placeholder="Shine SP"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="color">Color</label>
            <input
              id="color"
              name="color"
              value={form.color}
              onChange={handleChange}
              placeholder="Blue"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="seat_capacity">Seat capacity</label>
            <input
              id="seat_capacity"
              name="seat_capacity"
              type="number"
              min="1"
              max="8"
              value={form.seat_capacity}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.full}>
            <button className={styles.button} disabled={saving}>
              {saving ? "Saving..." : "Save Vehicle"}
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

      <section>
        <h2 className={styles.sectionTitle}>Registered vehicles</h2>
        {loading ? (
          <p className={styles.empty}>Loading vehicles...</p>
        ) : vehicles.length === 0 ? (
          <p className={styles.empty}>No vehicles added yet.</p>
        ) : (
          <div className={styles.grid}>
            {vehicles.map((vehicle, index) => (
              <article
                className={styles.card}
                key={vehicle.id || vehicle.vehicle_id || index}
              >
                <h3 className={styles.vehicleTitle}>
                  {vehicle.manufacturer} {vehicle.model}
                </h3>
                <p className={styles.muted}>{vehicle.registration_number}</p>
                <p className={styles.muted}>
                  {vehicle.vehicle_type} · {vehicle.color || "Color not specified"} ·{" "}
                  {vehicle.seat_capacity || 1} seats
                </p>
                <span className={styles.badge}>
                  {vehicle.verification_status || vehicle.status || "Registered"}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
