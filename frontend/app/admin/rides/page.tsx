"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  Bell,
  Bike,
  CalendarDays,
  CarFront,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Download,
  Eye,
  FileCheck,
  Headphones,
  LayoutDashboard,
  MapPin,
  Menu,
  Navigation,
  Search,
  ShieldCheck,
  Users,
  Wallet,
  X,
  XCircle,
} from "lucide-react";

import styles from "./page.module.css";

type RideStatus = "Completed" | "Ongoing" | "Pending" | "Cancelled";

type Ride = {
  id: string;
  passenger: string;
  rider: string;
  pickup: string;
  drop: string;
  date: string;
  vehicle: string;
  distance: string;
  fare: number;
  status: RideStatus;
};

const initialRides: Ride[] = [
  {
    id: "SR-10245",
    passenger: "Rahul Sharma",
    rider: "Amit Verma",
    pickup: "Virar Railway Station",
    drop: "Global City, Virar",
    date: "04 Dec 2026, 10:30 AM",
    vehicle: "Car",
    distance: "4.2 km",
    fare: 245,
    status: "Completed",
  },
  {
    id: "SR-10244",
    passenger: "Priya Patel",
    rider: "Rahul Sharma",
    pickup: "Borivali West",
    drop: "Kandivali East",
    date: "04 Dec 2026, 10:20 AM",
    vehicle: "Bike",
    distance: "6.8 km",
    fare: 185,
    status: "Ongoing",
  },
  {
    id: "SR-10243",
    passenger: "Amit Verma",
    rider: "Karan Mehta",
    pickup: "Nalasopara East",
    drop: "Vasai Road Station",
    date: "04 Dec 2026, 09:45 AM",
    vehicle: "Auto",
    distance: "5.1 km",
    fare: 125,
    status: "Pending",
  },
  {
    id: "SR-10242",
    passenger: "Neha Singh",
    rider: "Sanjay Kumar",
    pickup: "Virar East",
    drop: "Vasai West",
    date: "03 Dec 2026, 06:20 PM",
    vehicle: "Car",
    distance: "7.4 km",
    fare: 165,
    status: "Cancelled",
  },
  {
    id: "SR-10241",
    passenger: "Karan Mehta",
    rider: "Amit Verma",
    pickup: "Bhayandar Station",
    drop: "Mira Road",
    date: "03 Dec 2026, 11:00 AM",
    vehicle: "Auto",
    distance: "3.9 km",
    fare: 95,
    status: "Completed",
  },
  {
    id: "SR-10240",
    passenger: "Sneha Joshi",
    rider: "Rahul Sharma",
    pickup: "Andheri West",
    drop: "Jogeshwari",
    date: "03 Dec 2026, 09:15 AM",
    vehicle: "Car",
    distance: "4.5 km",
    fare: 145,
    status: "Completed",
  },
  {
    id: "SR-10239",
    passenger: "Rohit Joshi",
    rider: "Vikas Yadav",
    pickup: "Thane Station",
    drop: "Ghodbunder Road",
    date: "02 Dec 2026, 05:30 PM",
    vehicle: "Bike",
    distance: "8.2 km",
    fare: 210,
    status: "Ongoing",
  },
  {
    id: "SR-10238",
    passenger: "Vikas Yadav",
    rider: "Karan Mehta",
    pickup: "Mumbai Central",
    drop: "Dadar West",
    date: "02 Dec 2026, 02:15 PM",
    vehicle: "SUV",
    distance: "6.1 km",
    fare: 320,
    status: "Cancelled",
  },
];

const menuItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Passengers", href: "/admin/passengers", icon: Users },
  { label: "Riders", href: "/admin/riders", icon: Bike },
  { label: "Document Verification", href: "/admin/documents", icon: FileCheck },
  { label: "Ride Management", href: "/admin/rides", icon: Navigation },
  { label: "Bookings", href: "/admin/bookings", icon: ClipboardList },
  { label: "Payments & Commission", href: "/admin/payments", icon: Wallet },
  { label: "Complaints & Support", href: "/admin/support", icon: Headphones },
  { label: "SOS & Safety", href: "/admin/safety", icon: ShieldCheck },
  { label: "Offers & Promo Codes", href: "/admin/offers", icon: Activity },
  { label: "Reports & Analytics", href: "/admin/reports", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: AlertCircle },
];

export default function AdminRidesPage() {
  const [rides, setRides] = useState<Ride[]>(initialRides);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const counts = useMemo(
    () => ({
      All: rides.length,
      Completed: rides.filter((ride) => ride.status === "Completed").length,
      Ongoing: rides.filter((ride) => ride.status === "Ongoing").length,
      Pending: rides.filter((ride) => ride.status === "Pending").length,
      Cancelled: rides.filter((ride) => ride.status === "Cancelled").length,
    }),
    [rides]
  );

  const filteredRides = useMemo(() => {
    return rides.filter((ride) => {
      const matchesTab =
        activeTab === "All" || ride.status === activeTab;

      const searchText = search.toLowerCase();

      const matchesSearch = [
        ride.id,
        ride.passenger,
        ride.rider,
        ride.pickup,
        ride.drop,
        ride.vehicle,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchText);

      return matchesTab && matchesSearch;
    });
  }, [rides, activeTab, search]);

  const totalRevenue = rides
    .filter((ride) => ride.status === "Completed")
    .reduce((sum, ride) => sum + ride.fare, 0);

  const ongoingCount = rides.filter(
    (ride) => ride.status === "Ongoing"
  ).length;

  const completedCount = rides.filter(
    (ride) => ride.status === "Completed"
  ).length;

  const cancelledCount = rides.filter(
    (ride) => ride.status === "Cancelled"
  ).length;

  function exportCSV() {
    const headers = [
      "Ride ID",
      "Passenger",
      "Rider",
      "Pickup",
      "Drop",
      "Date",
      "Vehicle",
      "Distance",
      "Fare",
      "Status",
    ];

    const rows = filteredRides.map((ride) => [
      ride.id,
      ride.passenger,
      ride.rider,
      ride.pickup,
      ride.drop,
      ride.date,
      ride.vehicle,
      ride.distance,
      ride.fare,
      ride.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "smartride-rides.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  function updateRideStatus(id: string, status: RideStatus) {
    setRides((current) =>
      current.map((ride) =>
        ride.id === id ? { ...ride, status } : ride
      )
    );

    setSelectedRide((current) =>
      current && current.id === id
        ? { ...current, status }
        : current
    );
  }

  return (
    <div className={styles.shell}>
      {sidebarOpen && (
        <button
          className={styles.overlay}
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <aside
        className={`${styles.sidebar} ${
          sidebarOpen ? styles.sidebarOpen : ""
        }`}
      >
        <Link href="/admin" className={styles.brand}>
          <span className={styles.brandIcon}>
            <CarFront size={20} />
          </span>
          SmartRide
        </Link>

        <p className={styles.menuLabel}>ADMIN MENU</p>

        <nav className={styles.navigation}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/admin/rides";

            return (
              <Link
                href={item.href}
                key={item.href}
                className={`${styles.navLink} ${
                  active ? styles.navActive : ""
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={15} />
                <span>{item.label}</span>
                {active && <i />}
              </Link>
            );
          })}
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
          <XCircle size={15} />
          Logout
        </Link>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <button
              className={styles.menuButton}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={19} />
            </button>

            <strong>ADMIN PORTAL</strong>
            <span>›</span>
            <span>Dashboard / Ride Management</span>
          </div>

          <div className={styles.account}>
            <Bell size={17} />
            <span className={styles.accountAvatar}>A</span>
            <div>
              <strong>Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>RIDE MANAGEMENT</span>
              <h1>Manage all rides.</h1>
              <p>
                Monitor ride activity, track journeys and manage
                ride operations across the SmartRide platform.
              </p>
            </div>

            <div className={styles.heroIcon}>
              <Navigation size={27} />
            </div>
          </section>

          <section className={styles.stats}>
            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.blue}`}>
                <ClipboardList size={20} />
              </div>
              <div>
                <small>Total rides</small>
                <strong>{rides.length.toLocaleString("en-IN")}</strong>
                <span>All registered rides</span>
              </div>
            </article>

            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.green}`}>
                <CheckCircle2 size={20} />
              </div>
              <div>
                <small>Completed rides</small>
                <strong>{completedCount}</strong>
                <span>Successfully completed</span>
              </div>
            </article>

            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.purple}`}>
                <CarFront size={20} />
              </div>
              <div>
                <small>Ongoing rides</small>
                <strong>{ongoingCount}</strong>
                <span>Currently in progress</span>
              </div>
            </article>

            <article className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.amber}`}>
                <Wallet size={20} />
              </div>
              <div>
                <small>Completed ride revenue</small>
                <strong>₹{totalRevenue.toLocaleString("en-IN")}</strong>
                <span>Based on demo records</span>
              </div>
            </article>
          </section>

          <section className={styles.quickStats}>
            <div>
              <span className={styles.quickIcon}>
                <Clock3 size={17} />
              </span>
              <div>
                <small>Pending rides</small>
                <strong>{counts.Pending}</strong>
              </div>
            </div>

            <div>
              <span className={`${styles.quickIcon} ${styles.redIcon}`}>
                <XCircle size={17} />
              </span>
              <div>
                <small>Cancelled rides</small>
                <strong>{cancelledCount}</strong>
              </div>
            </div>

            <div>
              <span className={`${styles.quickIcon} ${styles.greenIcon}`}>
                <Activity size={17} />
              </span>
              <div>
                <small>Live ride activity</small>
                <strong>{ongoingCount} active</strong>
              </div>
            </div>
          </section>

          <section className={styles.directory}>
            <div className={styles.directoryHeader}>
              <div>
                <span className={styles.eyebrow}>RIDE DIRECTORY</span>
                <h2>All rides</h2>
                <p>
                  Search, review and monitor all passenger bookings.
                </p>
              </div>

              <button
                className={styles.exportButton}
                onClick={exportCSV}
              >
                <Download size={14} />
                Export CSV
              </button>
            </div>

            <div className={styles.searchBox}>
              <Search size={16} />
              <input
                type="text"
                placeholder="Search by ride ID, passenger, rider or location..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className={styles.tabs}>
              {(
                [
                  "All",
                  "Completed",
                  "Ongoing",
                  "Pending",
                  "Cancelled",
                ] as const
              ).map((tab) => (
                <button
                  key={tab}
                  className={
                    activeTab === tab ? styles.tabActive : ""
                  }
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                  <span>{counts[tab]}</span>
                </button>
              ))}
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Ride ID</th>
                    <th>Passenger</th>
                    <th>Rider</th>
                    <th>Route</th>
                    <th>Date & Time</th>
                    <th>Vehicle</th>
                    <th>Fare</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRides.map((ride) => (
                    <tr key={ride.id}>
                      <td>
                        <strong className={styles.rideId}>
                          {ride.id}
                        </strong>
                      </td>

                      <td className={styles.personCell}>
                        <span className={styles.avatar}>
                          {ride.passenger
                            .split(" ")
                            .map((word) => word[0])
                            .join("")}
                        </span>
                        <strong>{ride.passenger}</strong>
                      </td>

                      <td>{ride.rider}</td>

                      <td className={styles.routeCell}>
                        <span>
                          <MapPin size={12} />
                          {ride.pickup}
                        </span>
                        <span>
                          <Navigation size={12} />
                          {ride.drop}
                        </span>
                      </td>

                      <td>{ride.date}</td>

                      <td>
                        <span className={styles.vehicle}>
                          {ride.vehicle === "Bike" ? (
                            <Bike size={14} />
                          ) : (
                            <CarFront size={14} />
                          )}
                          {ride.vehicle}
                        </span>
                      </td>

                      <td className={styles.fare}>
                        ₹{ride.fare.toLocaleString("en-IN")}
                      </td>

                      <td>
                        <span
                          className={`${styles.status} ${
                            styles[ride.status.toLowerCase()]
                          }`}
                        >
                          <i />
                          {ride.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className={styles.viewButton}
                          onClick={() => setSelectedRide(ride)}
                        >
                          <Eye size={13} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredRides.length === 0 && (
                    <tr>
                      <td colSpan={9} className={styles.empty}>
                        No rides found. Try another search or filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.tableFooter}>
              Showing {filteredRides.length} of {rides.length} rides
            </div>
          </section>

          <footer className={styles.footer}>
            <span>© 2026 SmartRide. All rights reserved.</span>
            <span>✦ Safe journeys.</span>
          </footer>
        </div>
      </main>

      {selectedRide && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSelectedRide(null)}
        >
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className={styles.closeButton}
              onClick={() => setSelectedRide(null)}
              aria-label="Close details"
            >
              <X size={18} />
            </button>

            <span className={styles.eyebrow}>RIDE DETAILS</span>
            <h2>{selectedRide.id}</h2>
            <p className={styles.modalSub}>
              Complete ride information and current status.
            </p>

            <div className={styles.modalStatus}>
              <span
                className={`${styles.status} ${
                  styles[selectedRide.status.toLowerCase()]
                }`}
              >
                <i />
                {selectedRide.status}
              </span>
            </div>

            <div className={styles.detailGrid}>
              <div>
                <small>Passenger</small>
                <strong>{selectedRide.passenger}</strong>
              </div>
              <div>
                <small>Rider</small>
                <strong>{selectedRide.rider}</strong>
              </div>
              <div>
                <small>Pickup location</small>
                <strong>{selectedRide.pickup}</strong>
              </div>
              <div>
                <small>Drop location</small>
                <strong>{selectedRide.drop}</strong>
              </div>
              <div>
                <small>Date & time</small>
                <strong>{selectedRide.date}</strong>
              </div>
              <div>
                <small>Vehicle</small>
                <strong>{selectedRide.vehicle}</strong>
              </div>
              <div>
                <small>Distance</small>
                <strong>{selectedRide.distance}</strong>
              </div>
              <div>
                <small>Ride fare</small>
                <strong>₹{selectedRide.fare}</strong>
              </div>
            </div>

            <div className={styles.modalActions}>
              <label htmlFor="ride-status">Update ride status</label>
              <select
                id="ride-status"
                value={selectedRide.status}
                onChange={(event) =>
                  updateRideStatus(
                    selectedRide.id,
                    event.target.value as RideStatus
                  )
                }
              >
                <option value="Pending">Pending</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <p className={styles.demoNotice}>
              Demo interface: status changes are stored only in the
              current page state. Backend integration will be added
              in a later phase.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}