
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  MapPin,
  CalendarDays,
  Clock3,
  Users,
  Wallet,
  History,
  UserRound,
  Headphones,
  LogOut,
  ShieldCheck,
  ChevronRight,
  CarFront,
  Bike,
  BusFront,
  ArrowRight,
  Star,
  Navigation,
  Bell,
  Menu,
  ArrowUpRight,
  CircleHelp,
} from "lucide-react";
import styles from "./page.module.css";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type UserProfile = {
  id: string;
  full_name: string;
  phone: string;
  email?: string | null;
  role: string;
};

type Booking = {
  id: string;
  ride_id: string;
  passenger_id: string;
  pickup_location: string;
  passenger_count: number;
  total_fare: number | string;
  status: string;
  payment_status: string;
  booking_reference: string;
  requested_at: string;
};

type RideDetails = {
  id: string;
  origin: string;
  destination: string;
  departure_time: string;
  available_seats: number;
  distance_km: number | string;
  base_fare: number | string;
  status: string;
};

type WalletData = {
  balance: number | string;
  currency: string;
  status: string;
};

type Ride = {
  id: string;
  rider: string;
  initials: string;
  from: string;
  to: string;
  time: string;
  date: string;
  vehicle: string;
  price: number;
  seats: number;
  rating: number;
};

const navigation = [
  { label: "Dashboard", href: "/passenger", icon: LayoutDashboard },
  { label: "Find a Ride", href: "/passenger/search", icon: Search },
  { label: "My Bookings", href: "/passenger/bookings", icon: CalendarDays },
  { label: "Ride History", href: "/passenger/history", icon: History },
  { label: "My Wallet", href: "/passenger/wallet", icon: Wallet },
  { label: "My Profile", href: "/passenger/profile", icon: UserRound },
  { label: "Help & Support", href: "/passenger/support", icon: Headphones },
];

async function apiRequest<T>(
  endpoint: string,
  token: string
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const message = await response.text();

    throw new Error(
      `API error ${response.status}: ${message || response.statusText}`
    );
  }

  return response.json() as Promise<T>;
}

function formatCurrency(value: number | string | undefined) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) return "₹0";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value?: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value?: string) {
  if (!value) return "Time unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Time unavailable";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getInitials(name?: string) {
  if (!name) return "P";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function getStatus(status?: string) {
  return (status || "").toLowerCase();
}

export default function PassengerDashboard() {
  const router = useRouter();

  const [mobileMenu, setMobileMenu] = useState(false);

  const [pickup, setPickup] = useState("Virar Railway Station");
  const [drop, setDrop] = useState("Borivali Station");
  const [rideDate, setRideDate] = useState("");
  const [passengers, setPassengers] = useState("1");
  const [vehicle, setVehicle] = useState("All");
  const [searched, setSearched] = useState(false);
  const [selectedRide, setSelectedRide] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rideDetails, setRideDetails] = useState<
    Record<string, RideDetails>
  >({});
  const [wallet, setWallet] = useState<WalletData | null>(null);

  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [walletError, setWalletError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const token = sessionStorage.getItem("smartride_access_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      setLoading(true);
      setDashboardError("");
      setBookingError("");
      setWalletError("");

      try {
        const profilePromise = apiRequest<UserProfile>(
          "/api/v1/auth/me",
          token
        );

        const bookingsPromise = apiRequest<Booking[]>(
          "/api/v1/bookings/my",
          token
        );

        const walletPromise = apiRequest<WalletData>(
          "/api/v1/wallet/",
          token
        );

        const [profileResult, bookingsResult, walletResult] =
          await Promise.allSettled([
            profilePromise,
            bookingsPromise,
            walletPromise,
          ]);

        if (!active) return;

        if (
          profileResult.status === "rejected" &&
          String(profileResult.reason).includes("401")
        ) {
          sessionStorage.removeItem("smartride_access_token");
          sessionStorage.removeItem("smartride_user");
          router.replace("/login");
          return;
        }

        if (profileResult.status === "fulfilled") {
          setProfile(profileResult.value);
        } else {
          setDashboardError(
            "Profile load nahi ho paya. Please login again."
          );
        }

        let loadedBookings: Booking[] = [];

        if (bookingsResult.status === "fulfilled") {
          loadedBookings = bookingsResult.value;
          setBookings(loadedBookings);
        } else {
          setBookings([]);
          setBookingError("Bookings load nahi ho paayin.");
        }

        if (walletResult.status === "fulfilled") {
          setWallet(walletResult.value);
        } else {
          setWallet(null);
          setWalletError("Wallet balance load nahi ho paya.");
        }

        // Each booking contains ride_id.
        // Fetch ride details to display destination and departure time.
        const uniqueRideIds = [
          ...new Set(loadedBookings.map((booking) => booking.ride_id)),
        ];

        const rideResults = await Promise.allSettled(
          uniqueRideIds.map((rideId) =>
            apiRequest<RideDetails>(
              `/api/v1/rides/${rideId}`,
              token
            )
          )
        );

        if (!active) return;

        const details: Record<string, RideDetails> = {};

        rideResults.forEach((result, index) => {
          if (result.status === "fulfilled") {
            details[uniqueRideIds[index]] = result.value;
          }
        });

        setRideDetails(details);
      } catch {
        if (active) {
          setDashboardError(
            "Dashboard load nahi ho paya. Backend connection check karein."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [router]);

  const completedBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const bookingStatus = getStatus(booking.status);
      const rideStatus = getStatus(rideDetails[booking.ride_id]?.status);

      return (
        bookingStatus === "completed" ||
        rideStatus === "completed"
      );
    });
  }, [bookings, rideDetails]);

  const upcomingBookings = useMemo(() => {
    const now = new Date();

    return bookings
      .filter((booking) => {
        const bookingStatus = getStatus(booking.status);
        const ride = rideDetails[booking.ride_id];

        const excludedStatuses = [
          "cancelled",
          "canceled",
          "rejected",
          "completed",
        ];

        if (excludedStatuses.includes(bookingStatus)) return false;

        if (!ride?.departure_time) return false;

        const departure = new Date(ride.departure_time);

        if (Number.isNaN(departure.getTime())) return false;

        return (
          departure >= now &&
          !["cancelled", "canceled", "completed"].includes(
            getStatus(ride.status)
          )
        );
      })
      .sort((a, b) => {
        const dateA = new Date(
          rideDetails[a.ride_id]?.departure_time || 0
        ).getTime();

        const dateB = new Date(
          rideDetails[b.ride_id]?.departure_time || 0
        ).getTime();

        return dateA - dateB;
      });
  }, [bookings, rideDetails]);

  const nextBooking = upcomingBookings[0];

  // Public passenger ride-list API is not available yet.
  // Do not display hardcoded sample rides as real rides.
  const availableRides: Ride[] = [];

  const filteredRides = useMemo(() => {
    return availableRides.filter((ride) => {
      const matchesVehicle =
        vehicle === "All" || ride.vehicle === vehicle;

      const matchesPickup =
        !searched ||
        ride.from.toLowerCase().includes(pickup.trim().toLowerCase()) ||
        pickup.trim() === "";

      const matchesDrop =
        !searched ||
        ride.to.toLowerCase().includes(drop.trim().toLowerCase()) ||
        drop.trim() === "";

      return matchesVehicle && matchesPickup && matchesDrop;
    });
  }, [vehicle, searched, pickup, drop]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearched(true);
    setSelectedRide(null);
  };

  const resetSearch = () => {
    setPickup("");
    setDrop("");
    setRideDate("");
    setVehicle("All");
    setSearched(false);
    setSelectedRide(null);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("smartride_access_token");
    sessionStorage.removeItem("smartride_user");
    router.replace("/login");
  };

  const displayName = profile?.full_name || "Passenger";
  const initials = getInitials(displayName);

  return (
    <div className={styles.dashboard}>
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
            const active = item.href === "/passenger";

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
          <LogOut size={18} /> Logout
        </button>
      </aside>

      {mobileMenu && (
        <button
          className={styles.overlay}
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <main className={styles.main}>
        <header className={styles.topbar}>
          <button
            className={styles.menuButton}
            onClick={() => setMobileMenu(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className={styles.breadcrumb}>
            <span>PASSENGER PORTAL</span>
            <ChevronRight size={14} />
            <strong>Dashboard</strong>
          </div>

          <div className={styles.topActions}>
            <button
              className={styles.notificationButton}
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span />
            </button>

            <div className={styles.account}>
              <div className={styles.avatar}>{initials}</div>
              <div>
                <strong>{displayName}</strong>
                <span>My account</span>
              </div>
            </div>
          </div>
        </header>

        <div className={styles.content}>
          {dashboardError && (
            <p role="alert" style={{ color: "#dc2626", marginBottom: 16 }}>
              {dashboardError}
            </p>
          )}

          <section className={styles.welcome}>
            <div>
              <span className={styles.eyebrow}>PASSENGER DASHBOARD</span>
              <h1>Your journey starts here.</h1>
              <p>
                Welcome, {displayName}. Find comfortable rides, travel
                together and reach your destination with SmartRide.
              </p>
              <a href="#find-ride" className={styles.primaryLink}>
                Book a ride <ArrowRight size={16} />
              </a>
            </div>

            <div className={styles.welcomeArt}>
              <div className={styles.artCircle}>
                <CarFront size={45} />
              </div>
              <span className={styles.artDotOne} />
              <span className={styles.artDotTwo} />
            </div>
          </section>

          <section className={styles.statsGrid}>
            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.blue}`}>
                <CalendarDays size={20} />
              </div>
              <div>
                <span>Upcoming rides</span>
                <strong>{loading ? "..." : upcomingBookings.length}</strong>
                <small>Next scheduled trip</small>
              </div>
            </article>

            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.green}`}>
                <History size={20} />
              </div>
              <div>
                <span>Completed rides</span>
                <strong>
                  {loading ? "..." : completedBookings.length}
                </strong>
                <small>Your travel history</small>
              </div>
            </article>

            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.purple}`}>
                <Wallet size={20} />
              </div>
              <div>
                <span>Wallet balance</span>
                <strong>
                  {loading
                    ? "..."
                    : wallet
                      ? formatCurrency(wallet.balance)
                      : "—"}
                </strong>
                <small>
                  {walletError || "Available balance"}
                </small>
              </div>
            </article>
          </section>

          {bookingError && (
            <p role="alert" style={{ color: "#dc2626", marginTop: 12 }}>
              {bookingError}
            </p>
          )}

          <section className={styles.bookingSection} id="find-ride">
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.eyebrow}>PLAN YOUR TRIP</span>
                <h2>Where do you want to go?</h2>
                <p>
                  Enter your journey details to find available rides.
                </p>
              </div>
              <div className={styles.bookingIcon}>
                <Navigation size={25} />
              </div>
            </div>

            <form onSubmit={handleSearch}>
              <div className={styles.locationGrid}>
                <label className={styles.field}>
                  <span>
                    <MapPin size={15} /> Pickup location
                  </span>
                  <input
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    placeholder="Enter pickup location"
                    required
                  />
                </label>

                <div className={styles.routeArrow}>
                  <ArrowRight size={19} />
                </div>

                <label className={styles.field}>
                  <span>
                    <MapPin size={15} /> Drop location
                  </span>
                  <input
                    value={drop}
                    onChange={(e) => setDrop(e.target.value)}
                    placeholder="Enter destination"
                    required
                  />
                </label>
              </div>

              <div className={styles.tripOptions}>
                <label className={styles.field}>
                  <span>
                    <CalendarDays size={15} /> Travel date
                  </span>
                  <input
                    type="date"
                    value={rideDate}
                    onChange={(e) => setRideDate(e.target.value)}
                  />
                </label>

                <label className={styles.field}>
                  <span>
                    <Users size={15} /> Passengers
                  </span>
                  <select
                    value={passengers}
                    onChange={(e) => setPassengers(e.target.value)}
                  >
                    <option value="1">1 Passenger</option>
                    <option value="2">2 Passengers</option>
                    <option value="3">3 Passengers</option>
                    <option value="4">4 Passengers</option>
                  </select>
                </label>

                <label className={styles.field}>
                  <span>
                    <CarFront size={15} /> Vehicle type
                  </span>
                  <select
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                  >
                    <option value="All">All vehicles</option>
                    <option value="Bike">Bike</option>
                    <option value="Auto">Auto</option>
                    <option value="Car">Car</option>
                  </select>
                </label>

                <button type="submit" className={styles.searchButton}>
                  <Search size={17} /> Search rides
                </button>
              </div>
            </form>
          </section>

          <section className={styles.resultsSection}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.eyebrow}>RIDE DISCOVERY</span>
                <h2>
                  {searched ? "Search results" : "Available rides"}
                </h2>
                <p>
                  Live ride discovery will appear here when the passenger
                  search API is connected.
                </p>
              </div>

              {searched && (
                <button
                  className={styles.clearButton}
                  onClick={resetSearch}
                >
                  Clear search
                </button>
              )}
            </div>

            <div className={styles.vehicleFilters}>
              {[
                { value: "All", label: "All rides", icon: CarFront },
                { value: "Bike", label: "Bike", icon: Bike },
                { value: "Auto", label: "Auto", icon: BusFront },
                { value: "Car", label: "Car", icon: CarFront },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.value}
                    className={
                      vehicle === item.value ? styles.filterActive : ""
                    }
                    onClick={() => setVehicle(item.value)}
                  >
                    <Icon size={16} /> {item.label}
                  </button>
                );
              })}
            </div>

            {filteredRides.length > 0 ? (
              <div className={styles.rideGrid}>
                {filteredRides.map((ride) => (
                  <article className={styles.rideCard} key={ride.id}>
                    <div className={styles.rideTop}>
                      <div className={styles.riderInfo}>
                        <div className={styles.riderAvatar}>
                          {ride.initials}
                        </div>
                        <div>
                          <strong>{ride.rider}</strong>
                          <span>
                            <Star size={12} fill="currentColor" />{" "}
                            {ride.rating} rating
                          </span>
                        </div>
                      </div>
                      <span className={styles.vehicleTag}>
                        {ride.vehicle}
                      </span>
                    </div>

                    <div className={styles.routeDetails}>
                      <div className={styles.routeLine}>
                        <span className={styles.pickupDot} />
                        <div>
                          <small>Pickup</small>
                          <strong>{ride.from}</strong>
                        </div>
                      </div>
                      <div className={styles.routeLine}>
                        <span className={styles.dropDot} />
                        <div>
                          <small>Drop</small>
                          <strong>{ride.to}</strong>
                        </div>
                      </div>
                    </div>

                    <div className={styles.rideMeta}>
                      <span>
                        <Clock3 size={14} /> {ride.time}
                      </span>
                      <span>
                        <CalendarDays size={14} /> {ride.date}
                      </span>
                      <span>
                        <Users size={14} /> {ride.seats} seats
                      </span>
                    </div>

                    <div className={styles.rideBottom}>
                      <div>
                        <small>Starting fare</small>
                        <strong>{formatCurrency(ride.price)}</strong>
                      </div>
                      <button
                        onClick={() =>
                          setSelectedRide(
                            selectedRide === ride.id ? null : ride.id
                          )
                        }
                      >
                        {selectedRide === ride.id ? "Selected" : "View ride"}{" "}
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className={styles.emptyState}>
                <Search size={28} />
                <strong>No live rides available in this section yet</strong>
                <p>
                  Your dashboard is connected to bookings and wallet.
                  Passenger ride-search API is the next backend feature
                  required here.
                </p>
                <Link href="/passenger/search">
                  Open Find a Ride <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </section>

          <section className={styles.bottomGrid}>
            <article className={styles.upcomingCard}>
              <div className={styles.bottomHeading}>
                <div>
                  <span className={styles.eyebrow}>YOUR NEXT TRIP</span>
                  <h2>Upcoming booking</h2>
                </div>
                <Link href="/passenger/bookings">
                  View all <ArrowUpRight size={14} />
                </Link>
              </div>

              {loading ? (
                <p>Loading your booking...</p>
              ) : nextBooking ? (
                <>
                  <div className={styles.bookingStatus}>
                    <span />
                    {nextBooking.status}
                  </div>

                  <div className={styles.upcomingRoute}>
                    <div>
                      <span className={styles.pickupDot} />
                      <div>
                        <small>Pickup</small>
                        <strong>{nextBooking.pickup_location}</strong>
                      </div>
                    </div>

                    <div>
                      <span className={styles.dropDot} />
                      <div>
                        <small>Drop</small>
                        <strong>
                          {rideDetails[nextBooking.ride_id]?.destination ||
                            "Destination unavailable"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className={styles.upcomingFooter}>
                    <span>
                      <CalendarDays size={14} />
                      {formatDate(
                        rideDetails[nextBooking.ride_id]?.departure_time
                      )}
                    </span>
                    <span>
                      <Clock3 size={14} />
                      {formatTime(
                        rideDetails[nextBooking.ride_id]?.departure_time
                      )}
                    </span>
                    <strong>
                      {formatCurrency(nextBooking.total_fare)}
                    </strong>
                  </div>
                </>
              ) : (
                <div className={styles.emptyState}>
                  <CalendarDays size={25} />
                  <strong>No upcoming bookings</strong>
                  <p>Your next confirmed trip will appear here.</p>
                  <Link href="/passenger/bookings">
                    View my bookings
                  </Link>
                </div>
              )}
            </article>

            <article className={styles.mapCard}>
              <div className={styles.bottomHeading}>
                <div>
                  <span className={styles.eyebrow}>EXPLORE YOUR ROUTE</span>
                  <h2>Ride map</h2>
                </div>
                <span className={styles.mapLabel}>Map preview</span>
              </div>

              <div className={styles.mapPreview}>
                <div className={styles.mapRoadOne} />
                <div className={styles.mapRoadTwo} />
                <div className={styles.mapRoadThree} />
                <div className={styles.mapRoute} />
                <span className={styles.mapPinStart}>
                  <MapPin size={19} fill="currentColor" />
                </span>
                <span className={styles.mapPinEnd}>
                  <MapPin size={19} fill="currentColor" />
                </span>
                <span className={styles.mapLabelStart}>Pickup</span>
                <span className={styles.mapLabelEnd}>Destination</span>
                <div className={styles.mapCenter}>
                  <CarFront size={20} />
                </div>
              </div>

              <p className={styles.mapNote}>
                Live Google Maps routes and location tracking are not
                connected yet.
              </p>
            </article>
          </section>

          <section className={styles.helpBanner}>
            <div className={styles.helpIcon}>
              <CircleHelp size={22} />
            </div>
            <div>
              <strong>Need help with your journey?</strong>
              <p>
                Our support section is here to help with bookings, payments
                and travel questions.
              </p>
            </div>
            <Link href="/passenger/support">
              Get help <ChevronRight size={15} />
            </Link>
          </section>

          <footer className={styles.footer}>
            <span>© 2026 SmartRide. All rights reserved.</span>
            <span>✦ Safe journeys</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
