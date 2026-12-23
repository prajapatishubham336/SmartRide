"use client";

import { useEffect, useState } from "react";
import { apiRequest, getArray } from "../_components/api";
import styles from "./page.module.css";

export default function RideRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  async function loadRequests() {
    setLoading(true);
    try {
      const result = await apiRequest("/api/v1/bookings/rider?skip=0&limit=100");
      setRequests(getArray(result));
      setError("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  async function updateRequest(
    bookingId: string,
    action: "accept" | "reject",
  ) {
    setBusyId(bookingId);
    setError("");

    try {
      await apiRequest(`/api/v1/bookings/${bookingId}/${action}`, {
        method: "POST",
      });
      await loadRequests();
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
          <h1>Ride Requests</h1>
          <p className={styles.muted}>
            Review passenger booking requests for your rides.
          </p>
        </div>
        <span className={styles.badge}>{requests.length} requests</span>
      </header>

      {error && (
        <div className={`${styles.notice} ${styles.error}`}>{error}</div>
      )}

      <section className={styles.card}>
        {loading ? (
          <p className={styles.empty}>Loading requests...</p>
        ) : requests.length === 0 ? (
          <p className={styles.empty}>No ride requests available.</p>
        ) : (
          <div className={styles.list}>
            {requests.map((booking, index) => {
              const bookingId = String(
                booking.id || booking.booking_id || index,
              );
              const status = String(booking.status || "pending").toLowerCase();
              const canRespond = ["pending", "requested"].includes(status);

              return (
                <article className={styles.listItem} key={bookingId}>
                  <div>
                    <h3>
                      {booking.passenger_name ||
                        booking.passenger?.name ||
                        "Passenger"}{" "}
                      · {booking.passenger_count || 1} seat(s)
                    </h3>
                    <p>
                      {booking.pickup_location || booking.pickup || "Pickup"}{" "}
                      → {booking.drop_location || booking.drop || "Drop"}
                      <br />
                      Booking: {booking.booking_reference || bookingId}
                      {" · "}Fare: ₹{booking.total_fare ?? "—"}
                    </p>
                    <span className={styles.badge}>{status}</span>
                  </div>

                  {canRespond && (
                    <div className={styles.requestActions}>
                      <button
                        className={`${styles.button} ${styles.buttonSmall}`}
                        disabled={busyId === bookingId}
                        onClick={() => updateRequest(bookingId, "accept")}
                        type="button"
                      >
                        Accept
                      </button>
                      <button
                        className={`${styles.button} ${styles.buttonDanger} ${styles.buttonSmall}`}
                        disabled={busyId === bookingId}
                        onClick={() => updateRequest(bookingId, "reject")}
                        type="button"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
