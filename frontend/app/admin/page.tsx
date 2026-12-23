
"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  CarFront,
  FileCheck,
  MapPin,
  ClipboardList,
  Wallet,
  Headphones,
  ShieldAlert,
  Tag,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Bell,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  IndianRupee,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import styles from "./page.module.css";

const menuItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Passengers", href: "/admin/passengers", icon: Users },
  { label: "Riders", href: "/admin/riders", icon: CarFront },
  { label: "Document Verification", href: "/admin/documents", icon: FileCheck },
  { label: "Ride Management", href: "/admin/rides", icon: MapPin },
  { label: "Bookings", href: "/admin/bookings", icon: ClipboardList },
  { label: "Payments & Commission", href: "/admin/payments", icon: Wallet },
  { label: "Complaints & Support", href: "/admin/support", icon: Headphones },
  { label: "SOS & Safety", href: "/admin/safety", icon: ShieldAlert },
  { label: "Offers & Promo Codes", href: "/admin/offers", icon: Tag },
  { label: "Reports & Analytics", href: "/admin/analytics", icon: ChartNoAxesCombined },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

const stats = [
  {
    label: "Total passengers",
    value: "2,450",
    change: "+12.5%",
    note: "Compared to last month",
    icon: Users,
    color: "blue",
    up: true,
  },
  {
    label: "Total riders",
    value: "845",
    change: "+8.2%",
    note: "Compared to last month",
    icon: CarFront,
    color: "green",
    up: true,
  },
  {
    label: "Total bookings",
    value: "5,280",
    change: "+18.4%",
    note: "Compared to last month",
    icon: ClipboardList,
    color: "purple",
    up: true,
  },
  {
    label: "Platform revenue",
    value: "₹1,25,600",
    change: "+10.3%",
    note: "Compared to last month",
    icon: IndianRupee,
    color: "orange",
    up: true,
  },
];

const activities = [
  {
    title: "New rider registration",
    description: "Rahul Sharma registered as a new rider.",
    time: "5 minutes ago",
    type: "blue",
  },
  {
    title: "Document submitted",
    description: "A rider submitted their vehicle insurance.",
    time: "18 minutes ago",
    type: "green",
  },
  {
    title: "New booking completed",
    description: "Booking SR-10245 was completed successfully.",
    time: "32 minutes ago",
    type: "purple",
  },
  {
    title: "New support complaint",
    description: "A passenger raised a payment-related complaint.",
    time: "1 hour ago",
    type: "orange",
  },
];

const recentRides = [
  {
    id: "SR-10245",
    passenger: "Rahul Sharma",
    rider: "Amit Verma",
    route: "Virar → Global City",
    amount: "₹245",
    status: "Completed",
  },
  {
    id: "SR-10244",
    passenger: "Priya Patel",
    rider: "Karan Mehta",
    route: "Borivali → Kandivali",
    amount: "₹185",
    status: "Ongoing",
  },
  {
    id: "SR-10243",
    passenger: "Neha Singh",
    rider: "Rajesh Kumar",
    route: "Nalasopara → Vasai",
    amount: "₹95",
    status: "Cancelled",
  },
  {
    id: "SR-10242",
    passenger: "Amit Shah",
    rider: "Vikas Patil",
    route: "Mira Road → Bhayandar",
    amount: "₹150",
    status: "Completed",
  },
];

export default function AdminDashboard() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState("");

  const filteredRides = recentRides.filter((ride) =>
    `${ride.id} ${ride.passenger} ${ride.rider}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className={styles.dashboard}>
      {mobileMenu && (
        <button
          className={styles.mobileOverlay}
          onClick={() => setMobileMenu(false)}
          aria-label="Close menu"
        />
      )}

      <aside className={`${styles.sidebar} ${mobileMenu ? styles.sidebarOpen : ""}`}>
        <Link href="/admin" className={styles.brand}>
          <span className={styles.brandIcon}>
            <CarFront size={22} />
          </span>
          <span>Smart<span>Ride</span></span>
        </Link>

        <div className={styles.menuLabel}>ADMIN MENU</div>

        <nav className={styles.navigation}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/admin";

            return (
              <Link
                href={item.href}
                key={item.label}
                onClick={() => setMobileMenu(false)}
                className={`${styles.navItem} ${active ? styles.activeNav : ""}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {active && <span className={styles.activeDot} />}
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.adminCard}>
            <div className={styles.adminAvatar}>A</div>
            <strong>Administrator</strong>
            <span>Platform management</span>
            <span className={styles.adminStatus}>
              <i /> Account active
            </span>
          </div>

          <Link href="/login" className={styles.logout}>
            <LogOut size={17} />
            Logout
          </Link>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              className={styles.menuToggle}
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle menu"
            >
              {mobileMenu ? <X size={21} /> : <Menu size={21} />}
            </button>

            <div className={styles.breadcrumb}>
              <strong>ADMIN PORTAL</strong>
              <span>›</span>
              <span>Dashboard</span>
            </div>
          </div>

          <div className={styles.topbarRight}>
            <button className={styles.notification} aria-label="Notifications">
              <Bell size={19} />
              <i />
            </button>
            <div className={styles.profile}>
              <div className={styles.profileAvatar}>A</div>
              <div>
                <strong>Admin</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>SMART RIDE MANAGEMENT</span>
              <h1>Admin Dashboard</h1>
              <p>
                Welcome back! Here is what is happening across your SmartRide
                platform.
              </p>
            </div>
            <div className={styles.heroIcon}>
              <LayoutDashboard size={38} />
            </div>
          </section>

          <section className={styles.statsGrid}>
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <article className={styles.statCard} key={stat.label}>
                  <div className={`${styles.statIcon} ${styles[stat.color]}`}>
                    <Icon size={21} />
                  </div>
                  <div className={styles.statInfo}>
                    <span>{stat.label}</span>
                    <h2>{stat.value}</h2>
                    <small>
                      <ArrowUpRight size={13} />
                      {stat.change} <span>{stat.note}</span>
                    </small>
                  </div>
                </article>
              );
            })}
          </section>

          <section className={styles.quickGrid}>
            <Link href="/admin/documents" className={styles.quickCard}>
              <div className={`${styles.quickIcon} ${styles.orange}`}>
                <FileCheck size={21} />
              </div>
              <div>
                <strong>Document verification</strong>
                <span>Review rider documents</span>
              </div>
              <b>12</b>
            </Link>

            <Link href="/admin/riders" className={styles.quickCard}>
              <div className={`${styles.quickIcon} ${styles.purple}`}>
                <Users size={21} />
              </div>
              <div>
                <strong>Rider approvals</strong>
                <span>Pending rider registrations</span>
              </div>
              <b>8</b>
            </Link>

            <Link href="/admin/support" className={styles.quickCard}>
              <div className={`${styles.quickIcon} ${styles.red}`}>
                <AlertTriangle size={21} />
              </div>
              <div>
                <strong>Open complaints</strong>
                <span>Complaints awaiting response</span>
              </div>
              <b>5</b>
            </Link>
          </section>

          <section className={styles.middleGrid}>
            <article className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <span className={styles.eyebrow}>PLATFORM OVERVIEW</span>
                  <h3>Booking performance</h3>
                  <p>Monthly booking activity overview</p>
                </div>
                <select className={styles.periodSelect} defaultValue="month">
                  <option value="month">This month</option>
                  <option value="week">This week</option>
                  <option value="year">This year</option>
                </select>
              </div>

              <div className={styles.chart}>
                <div className={styles.chartYAxis}>
                  <span>600</span>
                  <span>450</span>
                  <span>300</span>
                  <span>150</span>
                  <span>0</span>
                </div>
                <div className={styles.chartBody}>
                  {[38, 55, 45, 72, 60, 85, 68, 92, 75, 58, 88, 100].map(
                    (height, index) => (
                      <div className={styles.barColumn} key={index}>
                        <div
                          className={styles.bar}
                          style={{ height: `${height}%` }}
                        />
                        <span>{index + 1}</span>
                      </div>
                    )
                  )}
                </div>
              </div>
              <div className={styles.chartLegend}>
                <span><i /> Total bookings</span>
                <span className={styles.chartNote}>Demo dashboard data</span>
              </div>
            </article>

            <article className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <span className={styles.eyebrow}>LIVE SUMMARY</span>
                  <h3>Ride status</h3>
                  <p>Current ride overview</p>
                </div>
              </div>

              <div className={styles.rideStatusList}>
                <div>
                  <span className={styles.statusIconBlue}><CarFront size={17} /></span>
                  <span>Ongoing rides</span>
                  <strong>24</strong>
                </div>
                <div>
                  <span className={styles.statusIconGreen}><CheckCircle2 size={17} /></span>
                  <span>Completed today</span>
                  <strong>186</strong>
                </div>
                <div>
                  <span className={styles.statusIconOrange}><Clock3 size={17} /></span>
                  <span>Pending bookings</span>
                  <strong>18</strong>
                </div>
                <div>
                  <span className={styles.statusIconRed}><AlertTriangle size={17} /></span>
                  <span>Cancelled today</span>
                  <strong>7</strong>
                </div>
              </div>
            </article>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeading}>
              <div>
                <span className={styles.eyebrow}>RECENT ACTIVITY</span>
                <h3>Recent ride bookings</h3>
                <p>Monitor the latest platform bookings</p>
              </div>

              <div className={styles.tableActions}>
                <div className={styles.searchBox}>
                  <Search size={16} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search booking..."
                  />
                </div>
                <Link href="/admin/bookings" className={styles.viewAll}>
                  View all <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Passenger</th>
                    <th>Rider</th>
                    <th>Route</th>
                    <th>Fare</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRides.map((ride) => (
                    <tr key={ride.id}>
                      <td className={styles.bookingId}>{ride.id}</td>
                      <td>{ride.passenger}</td>
                      <td>{ride.rider}</td>
                      <td>{ride.route}</td>
                      <td className={styles.amount}>{ride.amount}</td>
                      <td>
                        <span
                          className={`${styles.badge} ${
                            ride.status === "Completed"
                              ? styles.completed
                              : ride.status === "Ongoing"
                              ? styles.ongoing
                              : styles.cancelled
                          }`}
                        >
                          {ride.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredRides.length === 0 && (
                    <tr>
                      <td colSpan={6} className={styles.noResults}>
                        No matching bookings found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeading}>
              <div>
                <span className={styles.eyebrow}>LATEST UPDATES</span>
                <h3>Recent platform activity</h3>
                <p>Latest actions across SmartRide</p>
              </div>
            </div>

            <div className={styles.activityList}>
              {activities.map((activity, index) => (
                <div className={styles.activityItem} key={index}>
                  <span className={`${styles.activityDot} ${styles[activity.type]}`} />
                  <div>
                    <strong>{activity.title}</strong>
                    <p>{activity.description}</p>
                  </div>
                  <time>{activity.time}</time>
                </div>
              ))}
            </div>
          </section>

          <footer className={styles.footer}>
            <span>© 2026 SmartRide. All rights reserved.</span>
            <span>Admin Control Centre · Manage responsibly</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
