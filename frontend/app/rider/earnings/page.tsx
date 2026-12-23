"use client";

import { useEffect, useState } from "react";
import { apiRequest, getArray } from "../_components/api";
import styles from "./page.module.css";

export default function EarningsPage() {
  const [rides, setRides] = useState<any[]>([]);
  const [wallet, setWallet] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiRequest("/api/v1/rides/my?skip=0&limit=100").then(getArray),
      apiRequest("/api/v1/wallet/").catch(() => null),
    ])
      .then(([rideData, walletData]) => {
        setRides(rideData);
        setWallet(walletData);
      })
      .catch((err) => setError(err.message));
  }, []);

  const completedRides = rides.filter(
    (ride) => String(ride.status).toLowerCase() === "completed",
  );
  const grossEarnings = completedRides.reduce(
    (total, ride) =>
      total +
      Number(ride.total_fare ?? ride.fare ?? ride.fare_per_seat ?? 0),
    0,
  );

  function exportCsv() {
    const rows = [
      ["Ride ID", "Origin", "Destination", "Status", "Fare"],
      ...rides.map((ride) => [
        ride.id || ride.ride_id,
        ride.origin,
        ride.destination,
        ride.status,
        ride.total_fare ?? ride.fare ?? ride.fare_per_seat,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "smartride-earnings.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>My Earnings</h1>
          <p className={styles.muted}>
            Track completed ride value and wallet balance.
          </p>
        </div>
        <button className={styles.button} onClick={exportCsv} type="button">
          Export CSV
        </button>
      </header>

      {error && (
        <div className={`${styles.notice} ${styles.error}`}>{error}</div>
      )}

      <div className={styles.grid}>
        <article className={styles.card}>
          <p className={styles.statLabel}>Completed ride value</p>
          <p className={styles.earningValue}>₹{grossEarnings.toFixed(2)}</p>
        </article>
        <article className={styles.card}>
          <p className={styles.statLabel}>Completed rides</p>
          <p className={styles.earningValue}>{completedRides.length}</p>
        </article>
        <article className={styles.card}>
          <p className={styles.statLabel}>Wallet balance</p>
          <p className={styles.earningValue}>
            ₹
            {Number(
              wallet?.balance ?? wallet?.available_balance ?? 0,
            ).toFixed(2)}
          </p>
        </article>
        <article className={styles.card}>
          <p className={styles.statLabel}>Total rides</p>
          <p className={styles.earningValue}>{rides.length}</p>
        </article>
      </div>

      <section className={styles.card}>
        <h2 className={styles.sectionTitle}>Completed rides</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Route</th>
                <th>Date</th>
                <th>Fare</th>
              </tr>
            </thead>
            <tbody>
              {completedRides.map((ride, index) => (
                <tr key={ride.id || index}>
                  <td>
                    {ride.origin} → {ride.destination}
                  </td>
                  <td>
                    {ride.departure_time
                      ? new Date(ride.departure_time).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    ₹
                    {ride.total_fare ??
                      ride.fare ??
                      ride.fare_per_seat ??
                      "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {completedRides.length === 0 && (
            <p className={styles.empty}>No completed rides yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
