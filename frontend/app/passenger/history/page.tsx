
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bike,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock3,
  Download,
  Headset,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MapPin,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";
import styles from "./page.module.css";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type Ride = {
  id: string;
  driver: string;
  initials: string;
  vehicle: "Bike" | "Auto" | "Car";
  pickup: string;
  drop: string;
  date: string;
  time: string;
  passengers: number;
  fare: number;
  distance: string;
  duration: string;
};

type BookingApi = {
  id: string;
  booking_reference?: string;
  rider_name?: string | null;
  vehicle_type?: string | null;
  pickup_location: string;
  drop_location: string;
  departure_time?: string | null;
  requested_at?: string | null;
  passenger_count: number;
  total_fare: number | string;
  status: string;
};

const navigation = [
  { label: "Dashboard", href: "/passenger", icon: LayoutDashboard },
  { label: "Find a Ride", href: "/passenger/search", icon: Search },
  { label: "My Bookings", href: "/passenger/bookings", icon: CalendarDays },
  { label: "Ride History", href: "/passenger/history", icon: History },
  { label: "My Wallet", href: "/passenger/wallet", icon: Wallet },
  { label: "My Profile", href: "/passenger/profile", icon: UserRound },
  { label: "Help & Support", href: "/passenger/support", icon: Headset },
];

function formatDate(value?: string | null) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value?: string | null) {
  if (!value) return "Time unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time unavailable";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getVehicle(value?: string | null): Ride["vehicle"] {
  const type = (value || "").toLowerCase();

  if (type === "bike") return "Bike";
  if (type === "auto") return "Auto";

  return "Car";
}

function mapBooking(booking: BookingApi): Ride {
  const driver = booking.rider_name || "SmartRide Rider";

  return {
    id: booking.booking_reference || booking.id,
    driver,
    initials: driver
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "SR",
    vehicle: getVehicle(booking.vehicle_type),
    pickup: booking.pickup_location,
    drop: booking.drop_location,
    date: formatDate(booking.departure_time),
    time: formatTime(booking.departure_time),
    passengers: booking.passenger_count,
    fare: Number(booking.total_fare || 0),
    distance: "Not available",
    duration: "Not available",
  };
}

export default function PassengerHistoryPage() {
  const router = useRouter();

  const [rides, setRides] = useState<Ride[]>([]);
  const [search, setSearch] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState("All");
  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("smartride_access_token");
    sessionStorage.removeItem("smartride_user");
    router.replace("/login");
  };

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      setError("");

      try {
        const token = sessionStorage.getItem("smartride_access_token");

        if (!token) {
          throw new Error("Please login again to view your ride history.");
        }

        const response = await fetch(`${API_URL}/api/v1/bookings/my`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
        });

        if (response.status === 401 || response.status === 403) {
          throw new Error("Authentication failed. Please login again.");
        }

        if (!response.ok) {
          throw new Error("Unable to load your ride history.");
        }

        const data: BookingApi[] = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid ride history response.");
        }

        const completedRides = data
          .filter(
            (booking) => booking.status?.toLowerCase() === "completed"
          )
          .map(mapBooking);

        if (!cancelled) {
          setRides(completedRides);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading history."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadHistory();

    return () => {
      cancelled = true;
    };
  }, []);

  const totalSpent = rides.reduce((sum, ride) => sum + ride.fare, 0);

  const averageFare = rides.length
    ? Math.round(totalSpent / rides.length)
    : 0;

  const filteredRides = useMemo(() => {
    const term = search.trim().toLowerCase();

    return rides.filter((ride) => {
      const matchesSearch =
        !term ||
        ride.id.toLowerCase().includes(term) ||
        ride.driver.toLowerCase().includes(term) ||
        ride.pickup.toLowerCase().includes(term) ||
        ride.drop.toLowerCase().includes(term);

      const matchesVehicle =
        vehicleFilter === "All" || ride.vehicle === vehicleFilter;

      return matchesSearch && matchesVehicle;
    });
  }, [rides, search, vehicleFilter]);

  const exportCSV = () => {
    if (filteredRides.length === 0) return;

    const headers = [
      "Booking ID",
      "Driver",
      "Pickup",
      "Drop",
      "Date",
      "Time",
      "Vehicle",
      "Passengers",
      "Distance",
      "Duration",
      "Fare",
    ];

    const rows = filteredRides.map((ride) => [
      ride.id,
      ride.driver,
      ride.pickup,
      ride.drop,
      ride.date,
      ride.time,
      ride.vehicle,
      ride.passengers,
      ride.distance,
      ride.duration,
      ride.fare,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "smartride-ride-history.csv";

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.dashboard}>
      <aside
        className={`${styles.sidebar} ${
          mobileMenu ? styles.sidebarOpen : ""
        }`}
      >
        <Link
          href="/passenger"
          className={styles.brand}
          onClick={() => setMobileMenu(false)}
        >
          <span className={styles.brandIcon}>
            <CarFront size={23} />
          </span>
          <span>
            Smart<span>Ride</span>
          </span>
        </Link>

        <div className={styles.menuLabel}>PASSENGER MENU</div>

        <nav className={styles.navigation}>
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/passenger/history";

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenu(false)}
                className={`${styles.navLink} ${
                  active ? styles.navActive : ""
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {active && <span className={styles.activeDot} />}
              </Link>
            );
          })}
        </nav>

        <div className={styles.safetyCard}>
          <div className={styles.safetyIcon}>
            <ShieldCheck size={21} />
          </div>
          <h3>Your safety matters</h3>
          <p>
            Travel safely. Every journey matters to the SmartRide community.
          </p>
          <Link href="/passenger/support">Safety Centre →</Link>
        </div>

        <button
          type="button"
          className={styles.logout}
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {mobileMenu && (
        <button
          type="button"
          className={styles.overlay}
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <div className={styles.main}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setMobileMenu((value) => !value)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenu ? <X size={21} /> : <Menu size={21} />}
          </button>

          <div className={styles.topbarRight}>
            <div className={styles.account}>
              <div className={styles.accountAvatar}>S</div>
              <div>
                <strong>Passenger</strong>
                <span>My account</span>
              </div>
            </div>
          </div>
        </header>

        <main className={styles.content}>
          <section className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>YOUR TRAVEL HISTORY</span>
              <h1>Your journeys, remembered.</h1>
              <p>
                Look back at your completed SmartRide trips and track your
                travel expenses.
              </p>
            </div>
            <div className={styles.heroIcon}>
              <History size={42} />
            </div>
          </section>

          <section className={styles.stats}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>
                <History size={19} />
              </div>
              <div>
                <span>Total rides</span>
                <strong>{rides.length}</strong>
                <small>Completed journeys</small>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.greenIcon}`}>
                <CheckCircle2 size={19} />
              </div>
              <div>
                <span>Completed rides</span>
                <strong>{rides.length}</strong>
                <small>Successful trips</small>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.purpleIcon}`}>
                <Wallet size={19} />
              </div>
              <div>
                <span>Total spent</span>
                <strong>₹{totalSpent.toFixed(2)}</strong>
                <small>On completed rides</small>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.orangeIcon}`}>
                <CarFront size={19} />
              </div>
              <div>
                <span>Average fare</span>
                <strong>₹{averageFare}</strong>
                <small>Per completed ride</small>
              </div>
            </div>
          </section>

          <section className={styles.historySection}>
            <div className={styles.sectionHeader}>
              <div>
                <span className={styles.eyebrow}>PAST JOURNEYS</span>
                <h2>Your ride history</h2>
                <p>All your completed SmartRide trips in one place.</p>
              </div>

              <button
                type="button"
                className={styles.exportButton}
                onClick={exportCSV}
                disabled={loading || filteredRides.length === 0}
              >
                <Download size={15} />
                Export CSV
              </button>
            </div>

            <div className={styles.toolbar}>
              <label className={styles.searchBox}>
                <Search size={16} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by driver, ride ID or location..."
                />
              </label>

              <select
                className={styles.vehicleSelect}
                value={vehicleFilter}
                onChange={(event) => setVehicleFilter(event.target.value)}
                aria-label="Filter by vehicle"
              >
                <option value="All">All vehicles</option>
                <option value="Bike">Bike</option>
                <option value="Auto">Auto</option>
                <option value="Car">Car</option>
              </select>
            </div>

            {loading && (
              <div className={styles.emptyState}>
                <Clock3 size={28} />
                <strong>Loading ride history...</strong>
                <p>Please wait while we fetch your completed rides.</p>
              </div>
            )}

            {!loading && error && (
              <div className={styles.emptyState}>
                <strong>Unable to load history</strong>
                <p>{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                >
                  Try again
                </button>
              </div>
            )}

            {!loading && !error && (
              <>
                <div className={styles.historyList}>
                  {filteredRides.map((ride) => (
                    <article className={styles.rideCard} key={ride.id}>
                      <div className={styles.rideHeader}>
                        <div className={styles.driverInfo}>
                          <div className={styles.driverAvatar}>
                            {ride.initials}
                          </div>
                          <div>
                            <strong>{ride.driver}</strong>
                            <span>{ride.id}</span>
                          </div>
                        </div>

                        <span className={styles.completedBadge}>
                          <CheckCircle2 size={13} />
                          Completed
                        </span>
                      </div>

                      <div className={styles.route}>
                        <div className={styles.routePoint}>
                          <span className={styles.pickupDot} />
                          <div>
                            <small>Pickup location</small>
                            <strong>{ride.pickup}</strong>
                          </div>
                        </div>

                        <div className={styles.routePoint}>
                          <span className={styles.dropDot} />
                          <div>
                            <small>Drop location</small>
                            <strong>{ride.drop}</strong>
                          </div>
                        </div>
                      </div>

                      <div className={styles.meta}>
                        <span><CalendarDays size={14} /> {ride.date}</span>
                        <span><Clock3 size={14} /> {ride.time}</span>
                        <span>
                          {ride.vehicle === "Bike" ? (
                            <Bike size={14} />
                          ) : (
                            <CarFront size={14} />
                          )}
                          {ride.vehicle}
                        </span>
                        <span><MapPin size={14} /> {ride.distance}</span>
                        <span><Users size={14} /> {ride.passengers} passenger(s)</span>
                      </div>

                      <div className={styles.rideBottom}>
                        <div className={styles.fare}>
                          <small>Total fare</small>
                          <strong>₹{ride.fare.toFixed(2)}</strong>
                          <span>{ride.duration} journey</span>
                        </div>

                        <button
                          type="button"
                          className={styles.detailsButton}
                          onClick={() => setSelectedRide(ride)}
                        >
                          View details <ArrowRight size={14} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                {filteredRides.length === 0 && (
                  <div className={styles.emptyState}>
                    <Search size={30} />
                    <strong>
                      {rides.length === 0
                        ? "No completed rides yet"
                        : "No rides found"}
                    </strong>
                    <p>
                      {rides.length === 0
                        ? "Your completed journeys will appear here after your rider completes a ride."
                        : "Try another search term or vehicle filter."}
                    </p>
                    {rides.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          setVehicleFilter("All");
                        }}
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                )}

                <div className={styles.resultCount}>
                  Showing {filteredRides.length} of {rides.length} completed rides
                </div>
              </>
            )}
          </section>

          <footer className={styles.footer}>
            © 2026 SmartRide. All rights reserved.
            <span>✦ Safe journeys</span>
          </footer>
        </main>
      </div>

      {selectedRide && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSelectedRide(null)}
        >
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>RIDE DETAILS</span>
                <h2>{selectedRide.id}</h2>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedRide(null)}
                aria-label="Close ride details"
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.modalDriver}>
              <div className={styles.driverAvatar}>
                {selectedRide.initials}
              </div>
              <div>
                <strong>{selectedRide.driver}</strong>
                <span>{selectedRide.vehicle} · SmartRide driver</span>
              </div>
              <span className={styles.completedBadge}>
                <CheckCircle2 size={13} />
                Completed
              </span>
            </div>

            <div className={styles.modalDetails}>
              <p>
                <small>Pickup location</small>
                <strong>{selectedRide.pickup}</strong>
              </p>
              <p>
                <small>Drop location</small>
                <strong>{selectedRide.drop}</strong>
              </p>
              <p>
                <small>Date and time</small>
                <strong>{selectedRide.date} · {selectedRide.time}</strong>
              </p>
              <p>
                <small>Distance</small>
                <strong>{selectedRide.distance}</strong>
              </p>
              <p>
                <small>Duration</small>
                <strong>{selectedRide.duration}</strong>
              </p>
              <p>
                <small>Passengers</small>
                <strong>{selectedRide.passengers}</strong>
              </p>
              <p>
                <small>Total fare</small>
                <strong>₹{selectedRide.fare.toFixed(2)}</strong>
              </p>
            </div>

            <button
              type="button"
              className={styles.modalCloseButton}
              onClick={() => setSelectedRide(null)}
            >
              Close details
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
