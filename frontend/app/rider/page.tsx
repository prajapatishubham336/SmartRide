"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CarFront,
  CheckCircle2,
  Clock3,
  IndianRupee,
  Navigation,
  Plus,
  ClipboardList,
  Wallet,
} from "lucide-react";
import { apiRequest, getArray } from "./_components/api";
import styles from "./page.module.css";

export default function RiderDashboard() {
  const [rides, setRides] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiRequest("/api/v1/rides/my?skip=0&limit=100").then(getArray),
      apiRequest("/api/v1/bookings/rider?skip=0&limit=100")
        .then(getArray)
        .catch(() => []),
    ])
      .then(([rideData, bookingData]) => {
        setRides(rideData);
        setRequests(bookingData);
      })
      .catch((err) => setError(err.message));
  }, []);

  const completed = rides.filter(
    (ride) => String(ride.status).toLowerCase() === "completed",
  ).length;

  const pending = requests.filter((booking) =>
    ["pending", "requested"].includes(String(booking.status).toLowerCase()),
  ).length;

  const totalFare = rides.reduce(
    (sum, ride) =>
      sum +
      Number(ride.total_earnings ?? ride.fare ?? ride.total_fare ?? 0),
    0,
  );

  const stats = [
    { label: "Total Rides", value: rides.length, icon: CarFront },
    { label: "Completed Rides", value: completed, icon: CheckCircle2 },
    { label: "Pending Requests", value: pending, icon: Clock3 },
    {
      label: "Ride Value",
      value: `₹${totalFare.toFixed(0)}`,
      icon: IndianRupee,
    },
  ];

  const quickLinks = [
    {
      label: "Post a Ride",
      description: "Publish today's route",
      href: "/rider/post-ride",
      icon: Plus,
    },
    {
      label: "Ride Requests",
      description: "Respond to passengers",
      href: "/rider/requests",
      icon: ClipboardList,
    },
    {
      label: "Active Ride",
      description: "Manage your current trip",
      href: "/rider/active-ride",
      icon: Navigation,
    },
    {
      label: "My Earnings",
      description: "View ride payments",
      href: "/rider/earnings",
      icon: Wallet,
    },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>RIDER PANEL</p>
          <h1>Dashboard</h1>
          <p className={styles.muted}>
            Manage your daily routes, passengers and earnings.
          </p>
        </div>
        <Link className={styles.profileLink} href="/rider/profile">
          <span className={styles.avatar}>R</span>
          <span>Rider Account</span>
        </Link>
      </header>

      {error && (
        <div className={`${styles.notice} ${styles.error}`}>
          {error}. Please login again if your session has expired.
        </div>
      )}

      <section className={styles.banner}>
        <div>
          <p className={styles.eyebrow}>SMART RIDE PARTNER</p>
          <h2>Your journey starts here</h2>
          <p>
            Publish your daily route and connect with passengers whose pickup
            and drop locations fall along your way.
          </p>
          <Link className={styles.button} href="/rider/post-ride">
            <Plus size={16} />
            Post a Ride
          </Link>
        </div>
        <CarFront size={94} color="#4f83d8" strokeWidth={1.2} />
      </section>

      <section>
        <h2 className={styles.sectionTitle}>Overview</h2>
        <p className={styles.sectionSub}>
          Your riding activity at a glance
        </p>
        <div className={styles.grid}>
          {stats.map(({ label, value, icon: Icon }) => (
            <article className={styles.card} key={label}>
              <div className={styles.stat}>
                <span className={styles.statIcon}>
                  <Icon size={20} />
                </span>
                <div>
                  <div className={styles.statValue}>{value}</div>
                  <div className={styles.statLabel}>{label}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.quickSection}>
        <h2 className={styles.sectionTitle}>Quick actions</h2>
        <p className={styles.sectionSub}>Common rider tasks</p>
        <div className={styles.grid}>
          {quickLinks.map(({ label, description, href, icon: Icon }) => (
            <Link className={`${styles.card} ${styles.quickLink}`} href={href} key={href}>
              <Icon size={21} />
              <h3>{label}</h3>
              <p className={styles.muted}>{description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
