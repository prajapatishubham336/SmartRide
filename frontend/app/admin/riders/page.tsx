
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "./page.module.css";

type RiderStatus = "Active" | "Pending" | "Blocked";

type Rider = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  vehicle: string;
  registration: string;
  joined: string;
  rides: number;
  earnings: number;
  status: RiderStatus;
};

const initialRiders: Rider[] = [
  {
    id: "SR-R1001",
    name: "Amit Verma",
    initials: "AV",
    phone: "+91 98765 43210",
    email: "amit.verma@email.com",
    vehicle: "Car",
    registration: "MH 04 AB 1234",
    joined: "12 Oct 2026",
    rides: 124,
    earnings: 18600,
    status: "Active",
  },
  {
    id: "SR-R1002",
    name: "Rahul Sharma",
    initials: "RS",
    phone: "+91 98765 12340",
    email: "rahul.sharma@email.com",
    vehicle: "Bike",
    registration: "MH 02 CD 5678",
    joined: "18 Oct 2026",
    rides: 86,
    earnings: 12900,
    status: "Active",
  },
  {
    id: "SR-R1003",
    name: "Karan Mehta",
    initials: "KM",
    phone: "+91 98765 23450",
    email: "karan.mehta@email.com",
    vehicle: "Auto",
    registration: "MH 03 EF 9012",
    joined: "21 Oct 2026",
    rides: 61,
    earnings: 9150,
    status: "Active",
  },
  {
    id: "SR-R1004",
    name: "Sanjay Kumar",
    initials: "SK",
    phone: "+91 98765 34560",
    email: "sanjay.kumar@email.com",
    vehicle: "Car",
    registration: "MH 04 GH 3456",
    joined: "25 Oct 2026",
    rides: 0,
    earnings: 0,
    status: "Pending",
  },
  {
    id: "SR-R1005",
    name: "Vikas Yadav",
    initials: "VY",
    phone: "+91 98765 45670",
    email: "vikas.yadav@email.com",
    vehicle: "Bike",
    registration: "MH 01 JK 7890",
    joined: "29 Oct 2026",
    rides: 42,
    earnings: 6300,
    status: "Active",
  },
  {
    id: "SR-R1006",
    name: "Deepak Singh",
    initials: "DS",
    phone: "+91 98765 56780",
    email: "deepak.singh@email.com",
    vehicle: "Auto",
    registration: "MH 05 LM 1234",
    joined: "02 Nov 2026",
    rides: 18,
    earnings: 2700,
    status: "Blocked",
  },
  {
    id: "SR-R1007",
    name: "Manoj Patil",
    initials: "MP",
    phone: "+91 98765 67890",
    email: "manoj.patil@email.com",
    vehicle: "Car",
    registration: "MH 04 NP 5678",
    joined: "08 Nov 2026",
    rides: 29,
    earnings: 4350,
    status: "Pending",
  },
  {
    id: "SR-R1008",
    name: "Rohit Joshi",
    initials: "RJ",
    phone: "+91 98765 78901",
    email: "rohit.joshi@email.com",
    vehicle: "SUV",
    registration: "MH 12 QR 9012",
    joined: "15 Nov 2026",
    rides: 73,
    earnings: 10950,
    status: "Active",
  },
];

const tabs = ["All", "Active", "Pending", "Blocked"];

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

function formatMoney(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function AdminRidersPage() {
  const [riders, setRiders] = useState(initialRiders);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedRider, setSelectedRider] = useState<Rider | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const counts = useMemo(
    () => ({
      All: riders.length,
      Active: riders.filter((rider) => rider.status === "Active").length,
      Pending: riders.filter((rider) => rider.status === "Pending").length,
      Blocked: riders.filter((rider) => rider.status === "Blocked").length,
    }),
    [riders]
  );

  const totalCompletedRides = riders.reduce(
    (total, rider) => total + rider.rides,
    0
  );

  const filteredRiders = riders.filter((rider) => {
    const matchesTab =
      activeTab === "All" || rider.status === activeTab;

    const query = search.toLowerCase();

    const matchesSearch = [
      rider.id,
      rider.name,
      rider.phone,
      rider.email,
      rider.vehicle,
      rider.registration,
    ].some((value) => value.toLowerCase().includes(query));

    return matchesTab && matchesSearch;
  });

  const exportCSV = () => {
    const headers = [
      "Rider ID",
      "Name",
      "Phone",
      "Email",
      "Vehicle",
      "Registration",
      "Joined Date",
      "Completed Rides",
      "Earnings",
      "Status",
    ];

    const rows = filteredRiders.map((rider) => [
      rider.id,
      rider.name,
      rider.phone,
      rider.email,
      rider.vehicle,
      rider.registration,
      rider.joined,
      rider.rides,
      rider.earnings,
      rider.status,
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
    link.download = "smartride-riders.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const updateRiderStatus = (status: RiderStatus) => {
    if (!selectedRider) return;

    setRiders((current) =>
      current.map((rider) =>
        rider.id === selectedRider.id
          ? { ...rider, status }
          : rider
      )
    );

    setSelectedRider((current) =>
      current ? { ...current, status } : null
    );
  };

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
                item.href === "/admin/riders"
                  ? styles.navActive
                  : ""
              }`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
              {item.href === "/admin/riders" && <i />}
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
            <span>Dashboard / Riders</span>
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
              <span className={styles.eyebrow}>RIDER MANAGEMENT</span>
              <h1>Manage your riders.</h1>
              <p>
                Monitor rider accounts, review registrations and
                manage rider activity across SmartRide.
              </p>
            </div>
            <div className={styles.heroIcon}>♧</div>
          </div>

          <div className={styles.stats}>
            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.blue}`}>♧</div>
              <div>
                <small>Total riders</small>
                <strong>{counts.All}</strong>
                <span>Registered riders</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.green}`}>✓</div>
              <div>
                <small>Active riders</small>
                <strong>{counts.Active}</strong>
                <span>Approved accounts</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.amber}`}>◷</div>
              <div>
                <small>Pending approval</small>
                <strong>{counts.Pending}</strong>
                <span>Awaiting verification</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.purple}`}>⇄</div>
              <div>
                <small>Completed rides</small>
                <strong>{totalCompletedRides}</strong>
                <span>Across all riders</span>
              </div>
            </div>
          </div>

          <section className={styles.directory}>
            <div className={styles.directoryHeader}>
              <div>
                <span className={styles.eyebrow}>RIDER DIRECTORY</span>
                <h2>All riders</h2>
                <p>
                  Search rider profiles and manage account status.
                </p>
              </div>

              <button
                className={styles.exportButton}
                onClick={exportCSV}
              >
                ⇩ Export CSV
              </button>
            </div>

            <div className={styles.searchBox}>
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search by rider name, ID, phone or vehicle..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")}>✕</button>
              )}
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
                    <th>RIDER</th>
                    <th>RIDER ID</th>
                    <th>CONTACT</th>
                    <th>VEHICLE</th>
                    <th>COMPLETED RIDES</th>
                    <th>EARNINGS</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRiders.map((rider) => (
                    <tr key={rider.id}>
                      <td>
                        <div className={styles.personCell}>
                          <span className={styles.avatar}>
                            {rider.initials}
                          </span>
                          <div>
                            <strong>{rider.name}</strong>
                            <small>Joined {rider.joined}</small>
                          </div>
                        </div>
                      </td>

                      <td className={styles.riderId}>{rider.id}</td>

                      <td>
                        <div className={styles.contactCell}>
                          <strong>{rider.phone}</strong>
                          <small>{rider.email}</small>
                        </div>
                      </td>

                      <td>
                        <div className={styles.vehicleCell}>
                          <strong>{rider.vehicle}</strong>
                          <small>{rider.registration}</small>
                        </div>
                      </td>

                      <td className={styles.rideCount}>{rider.rides}</td>
                      <td className={styles.earnings}>
                        {formatMoney(rider.earnings)}
                      </td>

                      <td>
                        <span
                          className={`${styles.status} ${
                            styles[rider.status.toLowerCase()]
                          }`}
                        >
                          <i />
                          {rider.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className={styles.viewButton}
                          onClick={() => setSelectedRider(rider)}
                        >
                          ◉ View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredRiders.length === 0 && (
                    <tr>
                      <td colSpan={8} className={styles.empty}>
                        No riders found. Try another search or filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.tableFooter}>
              Showing {filteredRiders.length} of {riders.length} riders
            </div>
          </section>

          <footer className={styles.footer}>
            <span>© 2026 SmartRide. All rights reserved.</span>
            <span>✦ Safe journeys.</span>
          </footer>
        </section>
      </main>

      {selectedRider && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSelectedRider(null)}
        >
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className={styles.closeButton}
              onClick={() => setSelectedRider(null)}
            >
              ✕
            </button>

            <span className={styles.eyebrow}>RIDER PROFILE</span>
            <h2>{selectedRider.name}</h2>
            <p className={styles.modalSub}>{selectedRider.id}</p>

            <div className={styles.detailGrid}>
              <div>
                <small>Phone number</small>
                <strong>{selectedRider.phone}</strong>
              </div>
              <div>
                <small>Email address</small>
                <strong>{selectedRider.email}</strong>
              </div>
              <div>
                <small>Vehicle type</small>
                <strong>{selectedRider.vehicle}</strong>
              </div>
              <div>
                <small>Registration number</small>
                <strong>{selectedRider.registration}</strong>
              </div>
              <div>
                <small>Joined date</small>
                <strong>{selectedRider.joined}</strong>
              </div>
              <div>
                <small>Completed rides</small>
                <strong>{selectedRider.rides}</strong>
              </div>
              <div>
                <small>Total earnings</small>
                <strong>{formatMoney(selectedRider.earnings)}</strong>
              </div>
              <div>
                <small>Account status</small>
                <strong>{selectedRider.status}</strong>
              </div>
            </div>

            <div className={styles.modalActions}>
              <button
                className={styles.closeModalButton}
                onClick={() => setSelectedRider(null)}
              >
                Close
              </button>

              {selectedRider.status === "Pending" && (
                <button
                  className={styles.activateButton}
                  onClick={() => updateRiderStatus("Active")}
                >
                  Approve rider
                </button>
              )}

              {selectedRider.status === "Active" && (
                <button
                  className={styles.blockButton}
                  onClick={() => updateRiderStatus("Blocked")}
                >
                  Block rider
                </button>
              )}

              {selectedRider.status === "Blocked" && (
                <button
                  className={styles.activateButton}
                  onClick={() => updateRiderStatus("Active")}
                >
                  Unblock rider
                </button>
              )}
            </div>

            <p className={styles.demoNote}>
              Demo mode: Status changes are temporary and are not
              saved to a database.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
