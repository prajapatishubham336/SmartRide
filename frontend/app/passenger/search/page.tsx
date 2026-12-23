
"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bike,
  CalendarDays,
  CalendarCheck,
  CarFront,
  Clock3,
  MapPin,
  MapPinned,
  Search,
  SlidersHorizontal,
  Users,
  X,
  LayoutDashboard,
  History,
  Wallet,
  UserRound,
  Headset,
  ShieldCheck,
  LogOut,
  Menu,
} from "lucide-react";
import styles from "./page.module.css";

type VehicleType = "bike" | "auto" | "four_wheeler";

type Ride = {
  id: string;
  rider_id: string;
  vehicle_id: string;
  origin: string;
  destination: string;
  departure_time: string;
  total_seats: number;
  available_seats: number;
  distance_km: number | string;
  base_fare: number | string;
  status: string;
  recurrence_type: string;
  created_at: string;
  rider_name: string;
  vehicle_type: VehicleType;
  vehicle_manufacturer: string;
  vehicle_model: string;
  vehicle_seat_capacity: number;
};

const navigation = [
  { label: "Dashboard", href: "/passenger", icon: LayoutDashboard },
  { label: "Find a Ride", href: "/passenger/search", icon: Search },
  { label: "My Bookings", href: "/passenger/bookings", icon: CalendarCheck },
  { label: "Ride History", href: "/passenger/history", icon: History },
  { label: "My Wallet", href: "/passenger/wallet", icon: Wallet },
  { label: "My Profile", href: "/passenger/profile", icon: UserRound },
  { label: "Help & Support", href: "/passenger/support", icon: Headset },
];

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getVehicleName(type: VehicleType) {
  if (type === "bike") return "Bike";
  if (type === "auto") return "Auto";
  return "Car";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function FindRidePage() {
  const router = useRouter();

  const [mobileMenu, setMobileMenu] = useState(false);

  const [pickup, setPickup] = useState("Virar");
  const [drop, setDrop] = useState("Andheri");
  const [date, setDate] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [vehicle, setVehicle] = useState("All");

  const [rides, setRides] = useState<Ride[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);
  const [sortBy, setSortBy] = useState("recommended");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [bookingReference, setBookingReference] = useState("");

  const filteredRides = useMemo(() => {
    let result = [...rides];

    if (vehicle !== "All") {
      const typeMap: Record<string, VehicleType> = {
        Bike: "bike",
        Auto: "auto",
        Car: "four_wheeler",
      };

      result = result.filter(
        (ride) => ride.vehicle_type === typeMap[vehicle]
      );
    }

    if (sortBy === "price") {
      result.sort(
        (a, b) => Number(a.base_fare) - Number(b.base_fare)
      );
    } else if (sortBy === "time") {
      result.sort(
        (a, b) =>
          new Date(a.departure_time).getTime() -
          new Date(b.departure_time).getTime()
      );
    }

    return result;
  }, [rides, vehicle, sortBy]);

  const handleLogout = () => {
    sessionStorage.removeItem("smartride_access_token");
    sessionStorage.removeItem("smartride_user");
    router.replace("/login");
  };

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const token = sessionStorage.getItem("smartride_access_token");

    if (!token) {
      setError("Please login again to search available rides.");
      return;
    }

    setLoading(true);
    setError("");
    setRides([]);
    setSelectedRide(null);
    setSearched(true);

    try {
      const params = new URLSearchParams();

      params.set("origin", pickup.trim());
      params.set("destination", drop.trim());
      params.set("departure_date", date);
      params.set("passenger_count", passengers);
      params.set("skip", "0");
      params.set("limit", "50");

      if (vehicle !== "All") {
        const typeMap: Record<string, VehicleType> = {
          Bike: "bike",
          Auto: "auto",
          Car: "four_wheeler",
        };

        params.set("vehicle_type", typeMap[vehicle]);
      }

      const response = await fetch(
        `${API_URL}/api/v1/rides/search?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          "Authentication failed. Please login with your passenger account again."
        );
      }

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(
          result?.detail || `Search failed (${response.status})`
        );
      }

      const data: Ride[] = await response.json();
      setRides(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to search rides. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedRide) return;

    const token = sessionStorage.getItem("smartride_access_token");

    if (!token) {
      setBookingError("Please login again to book this ride.");
      return;
    }

    setBookingLoading(true);
    setBookingError("");
    setBookingSuccess("");
    setBookingReference("");

    try {
      const response = await fetch(`${API_URL}/api/v1/bookings/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ride_id: selectedRide.id,
          pickup_location: selectedRide.origin,
          drop_location: selectedRide.destination,
          passenger_count: Number(passengers),
          total_fare: Number(selectedRide.base_fare),
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const detail = result?.detail;

        throw new Error(
          typeof detail === "string"
            ? detail
            : `Booking failed (${response.status}). Please try again.`
        );
      }

      setBookingReference(result.booking_reference || result.id);
      setBookingSuccess(
        "Your booking request has been submitted successfully."
      );

      const updatedSeats = Math.max(
        0,
        selectedRide.available_seats - Number(passengers)
      );

      setRides((previousRides) =>
        previousRides.map((ride) =>
          ride.id === selectedRide.id
            ? { ...ride, available_seats: updatedSeats }
            : ride
        )
      );

      setSelectedRide((previousRide) =>
        previousRide
          ? { ...previousRide, available_seats: updatedSeats }
          : null
      );
    } catch (err) {
      setBookingError(
        err instanceof Error
          ? err.message
          : "Unable to complete booking. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const swapLocations = () => {
    setPickup(drop);
    setDrop(pickup);
  };

  const clearFilters = () => {
    setPickup("");
    setDrop("");
    setVehicle("All");
    setRides([]);
    setSearched(false);
    setError("");
  };

  return (
    <div className={styles.page}>
      <aside
        className={`${styles.sidebar} ${
          mobileMenu ? styles.sidebarOpen : ""
        }`}
      >
        <Link href="/passenger" className={styles.brand}>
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
            const active = item.href === "/passenger/search";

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
            onClick={() => setMobileMenu(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <Link href="/passenger" className={styles.backLink}>
            Dashboard
          </Link>

          <div className={styles.account}>
            <div className={styles.avatar}>S</div>
            <div>
              <strong>Passenger</strong>
              <span>My account</span>
            </div>
          </div>
        </header>

        <main className={styles.content}>
          <section className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>SMART RIDE SEARCH</span>
              <h1>Find your perfect ride.</h1>
              <p>
                Choose your route, compare available rides and travel comfortably
                with SmartRide.
              </p>
            </div>

            <div className={styles.heroIcon}>
              <MapPinned size={48} />
            </div>
          </section>

          <section className={styles.searchPanel}>
            <div className={styles.sectionTitle}>
              <div>
                <span className={styles.eyebrow}>PLAN YOUR JOURNEY</span>
                <h2>Where would you like to go?</h2>
              </div>
            </div>

            <form onSubmit={handleSearch}>
              <div className={styles.routeFields}>
                <label className={styles.field}>
                  <span><MapPin size={15} /> Pickup location</span>
                  <input
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    placeholder="Enter pickup location"
                    minLength={2}
                    required
                  />
                </label>

                <button
                  type="button"
                  className={styles.swapButton}
                  onClick={swapLocations}
                  aria-label="Swap pickup and drop locations"
                >
                  <ArrowRight size={19} />
                </button>

                <label className={styles.field}>
                  <span><MapPin size={15} /> Drop location</span>
                  <input
                    value={drop}
                    onChange={(e) => setDrop(e.target.value)}
                    placeholder="Enter destination"
                    minLength={2}
                    required
                  />
                </label>
              </div>

              <div className={styles.options}>
                <label className={styles.field}>
                  <span><CalendarDays size={15} /> Travel date</span>
                  <input
                    type="date"
                    value={date}
                    min={getLocalDate()}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </label>

                <label className={styles.field}>
                  <span><Users size={15} /> Passengers</span>
                  <select
                    value={passengers}
                    onChange={(e) => setPassengers(e.target.value)}
                  >
                    {[1, 2, 3, 4, 5, 6].map((count) => (
                      <option key={count} value={String(count)}>
                        {count} {count === 1 ? "Passenger" : "Passengers"}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={styles.field}>
                  <span><CarFront size={15} /> Vehicle type</span>
                  <select
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                  >
                    <option value="All">All vehicles</option>
                    <option value="Bike">Bike</option>
                    <option value="Auto">Auto</option>
                    <option value="Car">Four Wheeler</option>
                  </select>
                </label>

                <button
                  type="submit"
                  className={styles.searchButton}
                  disabled={loading}
                >
                  <Search size={16} />
                  {loading ? "Searching..." : "Search rides"}
                </button>
              </div>
            </form>
          </section>

          <section className={styles.results}>
            <div className={styles.resultsHeader}>
              <div>
                <span className={styles.eyebrow}>AVAILABLE RIDES</span>
                <h2>{searched ? "Search results" : "Find available rides"}</h2>
                <p>
                  {searched
                    ? `${filteredRides.length} rides found${date ? ` for ${date}` : ""}`
                    : "Enter your journey details to find rides."}
                </p>
              </div>

              <label className={styles.sortControl}>
                <SlidersHorizontal size={15} />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort rides"
                >
                  <option value="recommended">Recommended</option>
                  <option value="price">Lowest price</option>
                  <option value="time">Departure time</option>
                </select>
              </label>
            </div>

            <div className={styles.filterRow}>
              {["All", "Bike", "Auto", "Car"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setVehicle(item)}
                  className={`${styles.filterButton} ${
                    vehicle === item ? styles.filterActive : ""
                  }`}
                >
                  {item === "Bike" ? (
                    <Bike size={15} />
                  ) : (
                    <CarFront size={15} />
                  )}
                  {item === "All" ? "All rides" : item}
                </button>
              ))}
            </div>

            {error && (
              <div className={styles.emptyState}>
                <strong>Search error</strong>
                <p>{error}</p>
              </div>
            )}

            {loading && (
              <div className={styles.emptyState}>
                <Search size={30} />
                <strong>Searching available rides...</strong>
                <p>Please wait while we check SmartRide.</p>
              </div>
            )}

            <div className={styles.rideList}>
              {!loading && filteredRides.map((ride) => (
                <article className={styles.rideCard} key={ride.id}>
                  <div className={styles.rideHeader}>
                    <div className={styles.driver}>
                      <div className={styles.driverAvatar}>
                        {getInitials(ride.rider_name)}
                      </div>

                      <div>
                        <strong>{ride.rider_name}</strong>
                        <span>
                          {ride.vehicle_manufacturer} {ride.vehicle_model}
                        </span>
                      </div>
                    </div>

                    <span className={styles.vehicleTag}>
                      {getVehicleName(ride.vehicle_type)}
                    </span>
                  </div>

                  <div className={styles.route}>
                    <div className={styles.routePoint}>
                      <span className={styles.pickupDot} />
                      <div>
                        <small>Pickup location</small>
                        <strong>{ride.origin}</strong>
                      </div>
                    </div>

                    <div className={styles.routePoint}>
                      <span className={styles.dropDot} />
                      <div>
                        <small>Drop location</small>
                        <strong>{ride.destination}</strong>
                      </div>
                    </div>
                  </div>

                  <div className={styles.rideMeta}>
                    <span>
                      <Clock3 size={14} />
                      {formatTime(ride.departure_time)}
                    </span>

                    <span>
                      <CalendarDays size={14} />
                      {formatDate(ride.departure_time)}
                    </span>

                    <span>
                      <Users size={14} />
                      {ride.available_seats} seats
                    </span>
                  </div>

                  <div className={styles.rideFooter}>
                    <div>
                      <small>Starting fare</small>
                      <strong>₹{Number(ride.base_fare).toFixed(2)}</strong>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRide(ride);
                        setBookingError("");
                        setBookingSuccess("");
                      }}
                      className={styles.viewButton}
                    >
                      View ride <ArrowRight size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {!loading && searched && !error && filteredRides.length === 0 && (
              <div className={styles.emptyState}>
                <Search size={30} />
                <strong>No rides found</strong>
                <p>
                  No matching rides are currently available. Try another route,
                  date or vehicle type.
                </p>

                <button type="button" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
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
                <h2>Your selected ride</h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedRide(null)}
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.modalDriver}>
              <div className={styles.driverAvatar}>
                {getInitials(selectedRide.rider_name)}
              </div>

              <div>
                <strong>{selectedRide.rider_name}</strong>
                <span>
                  {getVehicleName(selectedRide.vehicle_type)} ·{" "}
                  {selectedRide.vehicle_manufacturer}{" "}
                  {selectedRide.vehicle_model}
                </span>
              </div>
            </div>

            <div className={styles.modalRoute}>
              <p>
                <small>Pickup</small>
                <strong>{selectedRide.origin}</strong>
              </p>

              <p>
                <small>Destination</small>
                <strong>{selectedRide.destination}</strong>
              </p>

              <p>
                <small>Departure</small>
                <strong>
                  {formatDate(selectedRide.departure_time)} ·{" "}
                  {formatTime(selectedRide.departure_time)}
                </strong>
              </p>

              <p>
                <small>Available seats</small>
                <strong>{selectedRide.available_seats}</strong>
              </p>
            </div>

            <div className={styles.modalFare}>
              <span>Starting fare</span>
              <strong>₹{Number(selectedRide.base_fare).toFixed(2)}</strong>
            </div>

            {bookingError && (
              <div className={styles.emptyState}>
                <strong>Booking failed</strong>
                <p>{bookingError}</p>
              </div>
            )}

            {bookingSuccess && (
              <div className={styles.demoNotice}>
                <strong>{bookingSuccess}</strong>
                <p>
                  Booking Reference: <strong>{bookingReference}</strong>
                </p>
                <p>Your booking is now saved in SmartRide.</p>
                <Link
                  href="/passenger/bookings"
                  className={styles.viewButton}
                >
                  View my bookings <ArrowRight size={14} />
                </Link>
              </div>
            )}

            {!bookingSuccess && (
              <button
                type="button"
                className={styles.searchButton}
                onClick={handleBooking}
                disabled={
                  bookingLoading ||
                  selectedRide.available_seats < Number(passengers)
                }
              >
                {bookingLoading
                  ? "Submitting booking..."
                  : "Confirm booking"}
              </button>
            )}

            <button
              type="button"
              className={styles.viewButton}
              onClick={() => setSelectedRide(null)}
              disabled={bookingLoading}
            >
              Close details
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
