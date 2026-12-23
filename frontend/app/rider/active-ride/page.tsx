"use client";

import { useEffect, useState } from "react";
import { apiRequest, getArray } from "../_components/api";
import styles from "./page.module.css";

export default function ActiveRidePage() {
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  async function loadActiveRides() {
    setLoading(true);
    try {
      const result = await apiRequest("/api/v1/rides/my?skip=0&limit=100");
      const allRides = getArray(result);
      setRides(
        allRides.filter((ride) =>
          ["active", "started", "in_progress"].includes(
            String(ride.status).toLowerCase(),
          ),
        ),
      );
      setError("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadActiveRides();
  }, []);

  async function completeRide(rideId: string) {
    setBusyId(rideId);
    setError("");
    try {
      await apiRequest(`/api/v1/rides/${rideId}/complete`, {
        method: "POST",
      });
      await loadActiveRides();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Active Ride</h1>
          <p className={styles.muted}>
            Track and manage your ongoing ride.
          </p>
        </div>
      </header>

      {error && (
        <div className={`${styles.notice} ${styles.error}`}>{error}</div>
      )}

      <section className={styles.card}>
        {loading ? (
          <p className={styles.empty}>Loading active rides...</p>
        ) : rides.length === 0 ? (
          <p className={styles.empty}>
            You do not have an active ride right now.
          </p>
        ) : (
          <div className={styles.list}>
            {rides.map((ride, index) => {
              const rideId = String(ride.id || ride.ride_id || index);

              return (
                <article className={styles.listItem} key={rideId}>
                  <div>
                    <h3 className={styles.rideRoute}>
                      {ride.origin} → {ride.destination}
                    </h3>
                    <p>
                      Departure:{" "}
                      {ride.departure_time
                        ? new Date(ride.departure_time).toLocaleString()
                        : "—"}
                      <br />
                      Vehicle: {ride.vehicle_type || "—"}
                      {" · "}Fare: ₹{ride.fare_per_seat ?? ride.fare ?? "—"}
                    </p>
                    <span className={`${styles.badge} ${styles.badgeGreen}`}>
                      {ride.status}
                    </span>
                  </div>

                  <button
                    className={`${styles.button} ${styles.buttonSmall}`}
                    disabled={busyId === rideId}
                    onClick={() => completeRide(rideId)}
                    type="button"
                  >
                    {busyId === rideId ? "Updating..." : "Complete ride"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
