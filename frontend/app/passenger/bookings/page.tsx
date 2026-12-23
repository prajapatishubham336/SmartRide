
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CalendarCheck,
  CarFront,
  CheckCircle2,
  Clock3,
  Search,
  X,
  XCircle,
  Users,
  ClipboardList,
  LayoutDashboard,
  History as HistoryIcon,
  Wallet,
  UserRound,
  Headset,
  ShieldCheck,
  LogOut,
  Menu,
} from "lucide-react";
import styles from "./page.module.css";

type BookingStatus =
  | "Pending"
  | "Accepted"
  | "Completed"
  | "Cancelled"
  | "Rejected";

type Filter = "All" | "Upcoming" | "Completed" | "Cancelled";

type ApiBooking = {
  id: string;
  ride_id: string;
  passenger_id: string;
  pickup_location: string;
  drop_location: string;
  passenger_count: number;
  total_fare: string | number;
  status: string;
  payment_status: string;
  booking_reference: string;
  requested_at: string;
  rider_name?: string | null;
  vehicle_type?: string | null;
  vehicle_manufacturer?: string | null;
  vehicle_model?: string | null;
  departure_time?: string | null;
};

type Booking = {
  id: string;
  bookingId: string;
  driver: string;
  initials: string;
  vehicle: string;
  pickup: string;
  drop: string;
  date: string;
  time: string;
  passengers: number;
  fare: number;
  status: BookingStatus;
  paymentStatus: string;
  departureTime: string | null;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const navigation = [
  { label: "Dashboard", href: "/passenger", icon: LayoutDashboard },
  { label: "Find a Ride", href: "/passenger/search", icon: Search },
  { label: "My Bookings", href: "/passenger/bookings", icon: CalendarCheck },
  { label: "Ride History", href: "/passenger/history", icon: HistoryIcon },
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

function mapStatus(status: string): BookingStatus {
  switch (status.toLowerCase()) {
    case "confirmed":
    case "accepted":
      return "Accepted";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    case "rejected":
      return "Rejected";
    default:
      return "Pending";
  }
}

function mapVehicle(type?: string | null) {
  switch (type?.toLowerCase()) {
    case "bike":
      return "Bike";
    case "auto":
      return "Auto";
    case "four_wheeler":
    case "car":
      return "Car";
    default:
      return "Vehicle";
  }
}

function toBooking(item: ApiBooking): Booking {
  const driver = item.rider_name || "SmartRide Driver";

  const initials = driver
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const departureTime = item.departure_time || null;

  return {
    id: item.booking_reference || item.id,
    bookingId: item.id,
    driver,
    initials: initials || "SR",
    vehicle: mapVehicle(item.vehicle_type),
    pickup: item.pickup_location || "Pickup unavailable",
    drop: item.drop_location || "Drop unavailable",
    date: formatDate(departureTime),
    time: formatTime(departureTime),
    passengers: Number(item.passenger_count || 1),
    fare: Number(item.total_fare || 0),
    status: mapStatus(item.status || ""),
    paymentStatus: item.payment_status || "Unknown",
    departureTime,
  };
}

export default function PassengerBookingsPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("smartride_access_token");
    sessionStorage.removeItem("smartride_user");
    router.replace("/login");
  };

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("smartride_access_token");

      if (!token) {
        setError("Please login again to view your bookings.");
        return;
      }

      const response = await fetch(`${API_URL}/api/v1/bookings/my`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("smartride_access_token");
          throw new Error("Session expired. Please login again.");
        }

        throw new Error(`Unable to load bookings (${response.status}).`);
      }

      const data: ApiBooking[] = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid bookings response from server.");
      }

      setBookings(data.map(toBooking));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const counts = useMemo(
    () => ({
      All: bookings.length,
      Upcoming: bookings.filter(
        (booking) =>
          (booking.status === "Pending" ||
            booking.status === "Accepted") &&
          (!booking.departureTime ||
            new Date(booking.departureTime).getTime() >= Date.now())
      ).length,
      Completed: bookings.filter(
        (booking) => booking.status === "Completed"
      ).length,
      Cancelled: bookings.filter(
        (booking) =>
          booking.status === "Cancelled" ||
          booking.status === "Rejected"
      ).length,
    }),
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const isUpcoming =
        (booking.status === "Pending" ||
          booking.status === "Accepted") &&
        (!booking.departureTime ||
          new Date(booking.departureTime).getTime() >= Date.now());

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Upcoming" && isUpcoming) ||
        (activeFilter === "Completed" &&
          booking.status === "Completed") ||
        (activeFilter === "Cancelled" &&
          (booking.status === "Cancelled" ||
            booking.status === "Rejected"));

      const term = search.trim().toLowerCase();

      const matchesSearch =
        !term ||
        booking.id.toLowerCase().includes(term) ||
        booking.driver.toLowerCase().includes(term) ||
        booking.pickup.toLowerCase().includes(term) ||
        booking.drop.toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [bookings, activeFilter, search]);

  const confirmCancel = async () => {
    if (!cancelTarget || cancelling) return;

    setCancelling(true);
    setError("");

    try {
      const token = sessionStorage.getItem("smartride_access_token");

      if (!token) {
        throw new Error("Please login again to cancel this booking.");
      }

      const response = await fetch(
        `${API_URL}/api/v1/bookings/${cancelTarget.bookingId}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem("smartride_access_token");
          throw new Error("Session expired. Please login again.");
        }

        throw new Error(
          data?.detail || "Unable to cancel this booking."
        );
      }

      if (data && typeof data === "object" && data.id) {
        const updatedBooking = toBooking(data as ApiBooking);

        setBookings((current) =>
          current.map((booking) =>
            booking.bookingId === cancelTarget.bookingId
              ? updatedBooking
              : booking
          )
        );
      } else {
        await loadBookings();
      }

      setSelectedBooking(null);
      setCancelTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Cancellation failed."
      );
    } finally {
      setCancelling(false);
    }
  };

  const statusClass = (status: BookingStatus) => {
    if (status === "Completed") return styles.completed;

    if (status === "Cancelled" || status === "Rejected") {
      return styles.cancelled;
    }

    return styles.upcoming;
  };

  return (
    <div className={styles.page}>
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
            const active = item.href === "/passenger/bookings";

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
          type="button"
          className={styles.overlay}
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              type="button"
              className={styles.menuButton}
              onClick={() => setMobileMenu((current) => !current)}
              aria-label="Toggle menu"
            >
              <Menu size={21} />
            </button>
            <div>
              <span className={styles.topbarTitle}>My Bookings</span>
              <span className={styles.topbarSubtitle}>
                Manage your journeys
              </span>
            </div>
          </div>

          <div className={styles.account}>
            <div className={styles.accountAvatar}>S</div>
            <div>
              <strong>Passenger</strong>
              <span>My account</span>
            </div>
          </div>
        </header>

        <main className={styles.content}>
          <section className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>YOUR BOOKINGS</span>
              <h1>Every journey, in one place.</h1>
              <p>
                View your upcoming trips, completed rides and booking history.
              </p>
            </div>
            <div className={styles.heroIcon}>
              <ClipboardList size={43} />
            </div>
          </section>

          <section className={styles.stats}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>
                <ClipboardList size={19} />
              </div>
              <div>
                <span>Total bookings</span>
                <strong>{counts.All}</strong>
                <small>All your bookings</small>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.greenIcon}`}>
                <CalendarDays size={19} />
              </div>
              <div>
                <span>Upcoming rides</span>
                <strong>{counts.Upcoming}</strong>
                <small>Future pending and accepted trips</small>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.purpleIcon}`}>
                <CheckCircle2 size={19} />
              </div>
              <div>
                <span>Completed rides</span>
                <strong>{counts.Completed}</strong>
                <small>Successful journeys</small>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.redIcon}`}>
                <XCircle size={19} />
              </div>
              <div>
                <span>Cancelled rides</span>
                <strong>{counts.Cancelled}</strong>
                <small>Cancelled or rejected bookings</small>
              </div>
            </div>
          </section>

          <section className={styles.bookingSection}>
            <div className={styles.sectionHeader}>
              <div>
                <span className={styles.eyebrow}>BOOKING ACTIVITY</span>
                <h2>My ride bookings</h2>
                <p>Manage and track all your SmartRide journeys.</p>
              </div>
              <Link href="/passenger/search" className={styles.findButton}>
                <Search size={15} />
                Find a ride
              </Link>
            </div>

            <div className={styles.toolbar}>
              <div className={styles.tabs}>
                {(
                  ["All", "Upcoming", "Completed", "Cancelled"] as Filter[]
                ).map((filter) => (
                  <button
                    type="button"
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`${styles.tab} ${
                      activeFilter === filter ? styles.activeTab : ""
                    }`}
                  >
                    {filter}
                    <span>{counts[filter]}</span>
                  </button>
                ))}
              </div>

              <label className={styles.searchBox}>
                <Search size={15} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search bookings..."
                />
              </label>
            </div>

            {error && (
              <div className={styles.emptyState}>
                <XCircle size={25} />
                <strong>Something went wrong</strong>
                <p>{error}</p>
                <button type="button" onClick={() => void loadBookings()}>
                  Try again
                </button>
              </div>
            )}

            {loading && (
              <div className={styles.emptyState}>
                <Clock3 size={28} />
                <strong>Loading your bookings...</strong>
                <p>Please wait while we fetch your booking history.</p>
              </div>
            )}

            {!loading && !error && (
              <>
                <div className={styles.bookingList}>
                  {filteredBookings.map((booking) => (
                    <article
                      className={styles.bookingCard}
                      key={booking.bookingId}
                    >
                      <div className={styles.bookingTop}>
                        <div className={styles.driverInfo}>
                          <div className={styles.driverAvatar}>
                            {booking.initials}
                          </div>
                          <div>
                            <strong>{booking.driver}</strong>
                            <span>{booking.id}</span>
                          </div>
                        </div>

                        <span
                          className={`${styles.status} ${statusClass(
                            booking.status
                          )}`}
                        >
                          {booking.status === "Completed" && (
                            <CheckCircle2 size={13} />
                          )}
                          {(booking.status === "Cancelled" ||
                            booking.status === "Rejected") && (
                            <XCircle size={13} />
                          )}
                          {(booking.status === "Pending" ||
                            booking.status === "Accepted") && (
                            <Clock3 size={13} />
                          )}
                          {booking.status}
                        </span>
                      </div>

                      <div className={styles.route}>
                        <div className={styles.routePoint}>
                          <span className={styles.pickupDot} />
                          <div>
                            <small>Pickup location</small>
                            <strong>{booking.pickup}</strong>
                          </div>
                        </div>
                        <div className={styles.routePoint}>
                          <span className={styles.dropDot} />
                          <div>
                            <small>Drop location</small>
                            <strong>{booking.drop}</strong>
                          </div>
                        </div>
                      </div>

                      <div className={styles.meta}>
                        <span>
                          <CalendarDays size={14} /> {booking.date}
                        </span>
                        <span>
                          <Clock3 size={14} /> {booking.time}
                        </span>
                        <span>
                          <CarFront size={14} /> {booking.vehicle}
                        </span>
                        <span>
                          <Users size={14} /> {booking.passengers} passenger(s)
                        </span>
                      </div>

                      <div className={styles.bookingBottom}>
                        <div className={styles.fare}>
                          <small>Total fare</small>
                          <strong>₹{booking.fare.toFixed(2)}</strong>
                        </div>

                        <div className={styles.actions}>
                          <button
                            type="button"
                            className={styles.detailsButton}
                            onClick={() => setSelectedBooking(booking)}
                          >
                            View details <ArrowRight size={14} />
                          </button>

                          {(booking.status === "Pending" ||
                            booking.status === "Accepted") && (
                            <button
                              type="button"
                              className={styles.cancelButton}
                              onClick={() => setCancelTarget(booking)}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {filteredBookings.length === 0 && (
                  <div className={styles.emptyState}>
                    <Search size={30} />
                    <strong>No bookings found</strong>
                    <p>Try changing your filter or search keyword.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setActiveFilter("All");
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}

                <div className={styles.resultCount}>
                  Showing {filteredBookings.length} of {bookings.length} bookings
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

      {selectedBooking && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSelectedBooking(null)}
        >
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>BOOKING DETAILS</span>
                <h2>{selectedBooking.id}</h2>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedBooking(null)}
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.modalDriver}>
              <div className={styles.driverAvatar}>
                {selectedBooking.initials}
              </div>
              <div>
                <strong>{selectedBooking.driver}</strong>
                <span>{selectedBooking.vehicle} · SmartRide driver</span>
              </div>
            </div>

            <div className={styles.modalDetails}>
              <p>
                <small>Pickup</small>
                <strong>{selectedBooking.pickup}</strong>
              </p>
              <p>
                <small>Drop</small>
                <strong>{selectedBooking.drop}</strong>
              </p>
              <p>
                <small>Date and time</small>
                <strong>
                  {selectedBooking.date} · {selectedBooking.time}
                </strong>
              </p>
              <p>
                <small>Passengers</small>
                <strong>{selectedBooking.passengers}</strong>
              </p>
              <p>
                <small>Booking status</small>
                <strong>{selectedBooking.status}</strong>
              </p>
              <p>
                <small>Payment status</small>
                <strong>{selectedBooking.paymentStatus}</strong>
              </p>
              <p>
                <small>Total fare</small>
                <strong>₹{selectedBooking.fare.toFixed(2)}</strong>
              </p>
            </div>

            <button
              type="button"
              className={styles.modalCloseButton}
              onClick={() => setSelectedBooking(null)}
            >
              Close details
            </button>
          </section>
        </div>
      )}

      {cancelTarget && (
        <div
          className={styles.modalBackdrop}
          onClick={() => !cancelling && setCancelTarget(null)}
        >
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.cancelIcon}>
              <XCircle size={27} />
            </div>
            <h2>Cancel this booking?</h2>
            <p className={styles.confirmText}>
              Are you sure you want to cancel booking {cancelTarget.id}?
              This will send a cancellation request to SmartRide.
            </p>
            <div className={styles.confirmActions}>
              <button
                type="button"
                className={styles.keepButton}
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
              >
                Keep booking
              </button>
              <button
                type="button"
                className={styles.confirmCancelButton}
                disabled={cancelling}
                onClick={() => void confirmCancel()}
              >
                {cancelling ? "Cancelling..." : "Yes, cancel"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
