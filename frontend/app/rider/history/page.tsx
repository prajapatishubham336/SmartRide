"use client";

import { useEffect, useState } from "react";
import { apiRequest, getArray } from "../_components/api";
import styles from "./page.module.css";

export default function RideHistoryPage() {
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    apiRequest("/api/v1/rides/my?skip=0&limit=100")
      .then(getArray)
      .then(setRides)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const visibleRides = rides.filter(
    (ride) =>
      filter === "all" || String(ride.status).toLowerCase() === filter,
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Ride History</h1>
          <p className={styles.muted}>
            Review the rides you have published.
          </p>
        </div>
        <span className={styles.badge}>{rides.length} rides</span>
      </header>

      <div className={`${styles.actions} ${styles.filters}`}>
        {["all", "completed", "cancelled", "scheduled"].map((status) => (
          <button
            className={`${styles.button} ${
              filter === status ? "" : styles.buttonSecondary
            }`}
            key={status}
            onClick={() => setFilter(status)}
            type="button"
          >
            {status[0].toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {error && (
        <div className={`${styles.notice} ${styles.error}`}>{error}</div>
      )}

      <section className={styles.card}>
        {loading ? (
          <p className={styles.empty}>Loading ride history...</p>
        ) : visibleRides.length === 0 ? (
          <p className={styles.empty}>No rides found for this filter.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Route</th>
                  <th>Departure</th>
                  <th>Vehicle</th>
                  <th>Seats</th>
                  <th>Fare</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visibleRides.map((ride, index) => (
                  <tr key={ride.id || ride.ride_id || index}>
                    <td>
                      {ride.origin || "—"} → {ride.destination || "—"}
                    </td>
                    <td>
                      {ride.departure_time
                        ? new Date(ride.departure_time).toLocaleString()
                        : "—"}
                    </td>
                    <td>{ride.vehicle_type || "—"}</td>
                    <td>
                      {ride.available_seats ?? ride.seats_available ?? "—"}
                    </td>
                    <td>₹{ride.fare_per_seat ?? ride.fare ?? "—"}</td>
                    <td>
                      <span className={styles.badge}>
                        {ride.status || "unknown"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
