
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "./page.module.css";

type BookingStatus =
  | "Confirmed"
  | "Completed"
  | "Pending"
  | "Cancelled";

type Booking = {
  id: string;
  passenger: string;
  initials: string;
  rider: string;
  pickup: string;
  drop: string;
  date: string;
  time: string;
  vehicle: string;
  fare: number;
  payment: string;
  status: BookingStatus;
};

const initialBookings: Booking[] = [
  {
    id: "BK-10245",
    passenger: "Rahul Sharma",
    initials: "RS",
    rider: "Amit Verma",
    pickup: "Virar Railway Station",
    drop: "Global City, Virar",
    date: "04 Dec 2026",
    time: "10:30 AM",
    vehicle: "Car",
    fare: 245,
    payment: "Paid",
    status: "Completed",
  },
  {
    id: "BK-10244",
    passenger: "Priya Patel",
    initials: "PP",
    rider: "Rahul Sharma",
    pickup: "Borivali West",
    drop: "Kandivali East",
    date: "04 Dec 2026",
    time: "10:20 AM",
    vehicle: "Bike",
    fare: 185,
    payment: "Paid",
    status: "Confirmed",
  },
  {
    id: "BK-10243",
    passenger: "Amit Verma",
    initials: "AV",
    rider: "Karan Mehta",
    pickup: "Nalasopara East",
    drop: "Vasai Road Station",
    date: "04 Dec 2026",
    time: "09:45 AM",
    vehicle: "Auto",
    fare: 125,
    payment: "Pending",
    status: "Pending",
  },
  {
    id: "BK-10242",
    passenger: "Neha Singh",
    initials: "NS",
    rider: "Sanjay Kumar",
    pickup: "Virar East",
    drop: "Vasai West",
    date: "03 Dec 2026",
    time: "06:20 PM",
    vehicle: "Car",
    fare: 165,
    payment: "Refunded",
    status: "Cancelled",
  },
  {
    id: "BK-10241",
    passenger: "Karan Mehta",
    initials: "KM",
    rider: "Amit Verma",
    pickup: "Bhayandar Station",
    drop: "Mira Road",
    date: "03 Dec 2026",
    time: "11:00 AM",
    vehicle: "Auto",
    fare: 95,
    payment: "Paid",
    status: "Completed",
  },
  {
    id: "BK-10240",
    passenger: "Sneha Joshi",
    initials: "SJ",
    rider: "Rahul Sharma",
    pickup: "Andheri West",
    drop: "Jogeshwari",
    date: "03 Dec 2026",
    time: "09:15 AM",
    vehicle: "Car",
    fare: 145,
    payment: "Paid",
    status: "Completed",
  },
  {
    id: "BK-10239",
    passenger: "Rohit Joshi",
    initials: "RJ",
    rider: "Vikas Yadav",
    pickup: "Thane Station",
    drop: "Ghodbunder Road",
    date: "02 Dec 2026",
    time: "05:30 PM",
    vehicle: "Bike",
    fare: 210,
    payment: "Pending",
    status: "Confirmed",
  },
  {
    id: "BK-10238",
    passenger: "Vikas Yadav",
    initials: "VY",
    rider: "Karan Mehta",
    pickup: "Mumbai Central",
    drop: "Dadar West",
    date: "02 Dec 2026",
    time: "02:15 PM",
    vehicle: "SUV",
    fare: 320,
    payment: "Refunded",
    status: "Cancelled",
  },
];

const tabs = [
  "All",
  "Confirmed",
  "Completed",
  "Pending",
  "Cancelled",
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState(initialBookings);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const counts = useMemo(() => {
    return {
      All: bookings.length,
      Confirmed: bookings.filter(
        (b) => b.status === "Confirmed"
      ).length,
      Completed: bookings.filter(
        (b) => b.status === "Completed"
      ).length,
      Pending: bookings.filter(
        (b) => b.status === "Pending"
      ).length,
      Cancelled: bookings.filter(
        (b) => b.status === "Cancelled"
      ).length,
    };
  }, [bookings]);

  const completedRevenue = bookings
    .filter((b) => b.status === "Completed")
    .reduce((sum, b) => sum + b.fare, 0);

  const filteredBookings = bookings.filter((booking) => {
    const matchesTab =
      activeTab === "All" || booking.status === activeTab;

    const query = search.toLowerCase();

    const matchesSearch = [
      booking.id,
      booking.passenger,
      booking.rider,
      booking.pickup,
      booking.drop,
      booking.vehicle,
    ].some((value) => value.toLowerCase().includes(query));

    return matchesTab && matchesSearch;
  });

  const exportCSV = () => {
    const headers = [
      "Booking ID",
      "Passenger",
      "Rider",
      "Pickup",
      "Drop",
      "Date",
      "Time",
      "Vehicle",
      "Fare",
      "Payment",
      "Status",
    ];

    const rows = filteredBookings.map((b) => [
      b.id,
      b.passenger,
      b.rider,
      b.pickup,
      b.drop,
      b.date,
      b.time,
      b.vehicle,
      b.fare,
      b.payment,
      b.status,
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
    const link = document.createElement("a");

    link.href = url;
    link.download = "smartride-bookings.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const updateStatus = (status: BookingStatus) => {
    if (!selectedBooking) return;

    setBookings((current) =>
      current.map((booking) =>
        booking.id === selectedBooking.id
          ? { ...booking, status }
          : booking
      )
    );

    setSelectedBooking((current) =>
      current ? { ...current, status } : null
    );
  };

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: "▦" },
    { label: "Passengers", href: "/admin/passengers", icon: "♙" },
    { label: "Riders", href: "/admin/riders", icon: "♧" },
    { label: "Document Verification", href: "/admin/documents", icon: "▤" },
    { label: "Ride Management", href: "/admin/rides", icon: "⇄" },
    { label: "Bookings", href: "/admin/bookings", icon: "▣" },
    { label: "Payments & Commission", href: "/admin/payments", icon: "₹" },
    { label: "Complaints & Support", href: "/admin/support", icon: "☏" },
    { label: "SOS & Safety", href: "/admin/safety", icon: "⚑" },
    { label: "Offers & Promo Codes", href: "/admin/offers", icon: "◇" },
    { label: "Reports & Analytics", href: "/admin/reports", icon: "▥" },
    { label: "Settings", href: "/admin/settings", icon: "⚙" },
  ];

  return (
    <div className={styles.shell}>
      {sidebarOpen && (
        <button
          className={styles.overlay}
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`${styles.sidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
      >
        <Link href="/admin" className={styles.brand}>
          <span className={styles.brandIcon}>S</span>
          SmartRide
        </Link>

        <p className={styles.menuLabel}>ADMIN MENU</p>

        <nav className={styles.navigation}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`${styles.navLink} ${
                item.href === "/admin/bookings"
                  ? styles.navActive
                  : ""
              }`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
              {item.href === "/admin/bookings" && (
                <i />
              )}
            </Link>
          ))}
        </nav>

        <div className={styles.adminCard}>
          <div className={styles.adminAvatar}>A</div>
          <strong>Administrator</strong>
          <span>Platform management</span>
          <small>
            <i /> Account active
          </small>
        </div>

        <Link href="/login" className={styles.logout}>
          ↪ Logout
        </Link>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <button
              className={styles.menuButton}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              ☰
            </button>
            <strong>ADMIN PORTAL</strong>
            <span>›</span>
            <span>Dashboard / Bookings</span>
          </div>

          <div className={styles.account}>
            <div className={styles.accountAvatar}>A</div>
            <div>
              <strong>Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        <section className={styles.content}>
          <div className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>
                BOOKING MANAGEMENT
              </span>
              <h1>Manage all bookings.</h1>
              <p>
                Track passenger reservations, monitor booking
                statuses and manage platform bookings.
              </p>
            </div>
            <div className={styles.heroIcon}>▣</div>
          </div>

          <div className={styles.stats}>
            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.blue}`}>▣</div>
              <div>
                <small>Total bookings</small>
                <strong>{counts.All}</strong>
                <span>All booking records</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.green}`}>✓</div>
              <div>
                <small>Completed bookings</small>
                <strong>{counts.Completed}</strong>
                <span>Successfully completed</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.amber}`}>◷</div>
              <div>
                <small>Pending bookings</small>
                <strong>{counts.Pending}</strong>
                <span>Awaiting confirmation</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.purple}`}>₹</div>
              <div>
                <small>Completed revenue</small>
                <strong>₹{completedRevenue.toLocaleString("en-IN")}</strong>
                <span>From completed bookings</span>
              </div>
            </div>
          </div>

          <section className={styles.directory}>
            <div className={styles.directoryHeader}>
              <div>
                <span className={styles.eyebrow}>
                  BOOKING DIRECTORY
                </span>
                <h2>All bookings</h2>
                <p>
                  Search, review and manage passenger reservations.
                </p>
              </div>

              <button
                className={styles.exportButton}
                onClick={exportCSV}
              >
                ⇩ Export CSV
              </button>
            </div>

            <div className={styles.filters}>
              <div className={styles.searchBox}>
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search booking ID, passenger, rider or route..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button onClick={() => setSearch("")}>
                    ✕
                  </button>
                )}
              </div>
            </div>

            <div className={styles.tabs}>
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={
                    activeTab === tab ? styles.tabActive : ""
                  }
                >
                  {tab}
                  <span>{counts[tab as keyof typeof counts]}</span>
                </button>
              ))}
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>BOOKING ID</th>
                    <th>PASSENGER</th>
                    <th>RIDER</th>
                    <th>ROUTE</th>
                    <th>DATE & TIME</th>
                    <th>VEHICLE</th>
                    <th>FARE</th>
                    <th>PAYMENT</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td className={styles.bookingId}>
                        {booking.id}
                      </td>

                      <td>
                        <div className={styles.personCell}>
                          <span className={styles.avatar}>
                            {booking.initials}
                          </span>
                          <strong>{booking.passenger}</strong>
                        </div>
                      </td>

                      <td>{booking.rider}</td>

                      <td>
                        <div className={styles.route}>
                          <span>{booking.pickup}</span>
                          <small>↓ {booking.drop}</small>
                        </div>
                      </td>

                      <td>
                        <div className={styles.dateCell}>
                          <strong>{booking.date}</strong>
                          <small>{booking.time}</small>
                        </div>
                      </td>

                      <td>{booking.vehicle}</td>
                      <td className={styles.fare}>
                        ₹{booking.fare}
                      </td>

                      <td>
                        <span
                          className={`${styles.payment} ${
                            styles[booking.payment.toLowerCase()]
                          }`}
                        >
                          {booking.payment}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`${styles.status} ${
                            styles[booking.status.toLowerCase()]
                          }`}
                        >
                          <i />
                          {booking.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className={styles.viewButton}
                          onClick={() => setSelectedBooking(booking)}
                        >
                          ◉ View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredBookings.length === 0 && (
                    <tr>
                      <td colSpan={10} className={styles.empty}>
                        No bookings found. Try another search or filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.tableFooter}>
              Showing {filteredBookings.length} of {bookings.length} bookings
            </div>
          </section>

          <footer className={styles.footer}>
            <span>© 2026 SmartRide. All rights reserved.</span>
            <span>✦ Safe journeys.</span>
          </footer>
        </section>
      </main>

      {selectedBooking && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSelectedBooking(null)}
        >
          <section
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className={styles.closeButton}
              onClick={() => setSelectedBooking(null)}
            >
              ✕
            </button>

            <span className={styles.eyebrow}>
              BOOKING DETAILS
            </span>

            <h2>{selectedBooking.id}</h2>
            <p className={styles.modalSub}>
              Complete booking information
            </p>

            <div className={styles.detailGrid}>
              <div>
                <small>Passenger</small>
                <strong>{selectedBooking.passenger}</strong>
              </div>
              <div>
                <small>Rider</small>
                <strong>{selectedBooking.rider}</strong>
              </div>
              <div>
                <small>Pickup location</small>
                <strong>{selectedBooking.pickup}</strong>
              </div>
              <div>
                <small>Drop location</small>
                <strong>{selectedBooking.drop}</strong>
              </div>
              <div>
                <small>Date & time</small>
                <strong>
                  {selectedBooking.date}, {selectedBooking.time}
                </strong>
              </div>
              <div>
                <small>Vehicle</small>
                <strong>{selectedBooking.vehicle}</strong>
              </div>
              <div>
                <small>Fare</small>
                <strong>₹{selectedBooking.fare}</strong>
              </div>
              <div>
                <small>Payment</small>
                <strong>{selectedBooking.payment}</strong>
              </div>
              <div>
                <small>Booking status</small>
                <strong>{selectedBooking.status}</strong>
              </div>
            </div>

            <div className={styles.modalActions}>
              <button
                className={styles.closeModalButton}
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>

              {selectedBooking.status !== "Completed" &&
                selectedBooking.status !== "Cancelled" && (
                  <>
                    <button
                      className={styles.cancelButton}
                      onClick={() => updateStatus("Cancelled")}
                    >
                      Cancel booking
                    </button>

                    <button
                      className={styles.confirmButton}
                      onClick={() => updateStatus("Confirmed")}
                    >
                      Confirm booking
                    </button>
                  </>
                )}
            </div>

            <p className={styles.demoNote}>
              Demo mode: Booking changes are stored only in the
              current page state. They are not saved to a database.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
