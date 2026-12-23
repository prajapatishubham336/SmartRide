
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard, Users, CarFront, FileCheck, MapPin, ClipboardList,
  CreditCard, Headphones, ShieldAlert, Tag, ChartNoAxesColumn,
  Settings, Search, Download, Eye, Bell, ChevronRight, LogOut,
  Ban, CheckCircle2, Menu, X
} from "lucide-react";
import styles from "./page.module.css";

type Passenger = {
  id: string;
  name: string;
  initials: string;
  city: string;
  email: string;
  phone: string;
  joined: string;
  rides: number;
  spent: number;
  status: "Active" | "Blocked";
};

const initialPassengers: Passenger[] = [
  { id: "PS-10245", name: "Rahul Sharma", initials: "RS", city: "Virar", email: "rahul.sharma@example.com", phone: "+91 98765 43210", joined: "20 Nov 2026", rides: 24, spent: 4850, status: "Active" },
  { id: "PS-10244", name: "Priya Patel", initials: "PP", city: "Borivali", email: "priya.patel@example.com", phone: "+91 98765 12345", joined: "18 Nov 2026", rides: 18, spent: 3250, status: "Active" },
  { id: "PS-10243", name: "Amit Verma", initials: "AV", city: "Nalasopara", email: "amit.verma@example.com", phone: "+91 98123 45678", joined: "15 Nov 2026", rides: 12, spent: 2180, status: "Active" },
  { id: "PS-10242", name: "Neha Singh", initials: "NS", city: "Vasai", email: "neha.singh@example.com", phone: "+91 98222 34455", joined: "12 Nov 2026", rides: 8, spent: 1460, status: "Blocked" },
  { id: "PS-10241", name: "Karan Mehta", initials: "KM", city: "Mira Road", email: "karan.mehta@example.com", phone: "+91 98889 11223", joined: "10 Nov 2026", rides: 31, spent: 6120, status: "Active" },
  { id: "PS-10240", name: "Sneha Joshi", initials: "SJ", city: "Andheri", email: "sneha.joshi@example.com", phone: "+91 98721 91009", joined: "08 Nov 2026", rides: 5, spent: 750, status: "Active" },
  { id: "PS-10239", name: "Vikas Kumar", initials: "VK", city: "Thane", email: "vikas.kumar@example.com", phone: "+91 98765 12000", joined: "06 Nov 2026", rides: 16, spent: 2890, status: "Active" },
  { id: "PS-10238", name: "Anjali Desai", initials: "AD", city: "Mumbai", email: "anjali.desai@example.com", phone: "+91 98765 22000", joined: "04 Nov 2026", rides: 19, spent: 3540, status: "Blocked" },
];

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Passengers", href: "/admin/passengers", icon: Users },
  { label: "Riders", href: "/admin/riders", icon: CarFront },
  { label: "Document Verification", href: "/admin/documents", icon: FileCheck },
  { label: "Ride Management", href: "/admin/rides", icon: MapPin },
  { label: "Bookings", href: "/admin/bookings", icon: ClipboardList },
  { label: "Payments & Commission", href: "/admin/payments", icon: CreditCard },
  { label: "Complaints & Support", href: "/admin/support", icon: Headphones },
  { label: "SOS & Safety", href: "/admin/safety", icon: ShieldAlert },
  { label: "Offers & Promo Codes", href: "/admin/offers", icon: Tag },
  { label: "Reports & Analytics", href: "/admin/reports", icon: ChartNoAxesColumn },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminPassengersPage() {
  const [passengers, setPassengers] = useState(initialPassengers);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"All" | "Active" | "Blocked">("All");
  const [statusFilter, setStatusFilter] = useState("All passengers");
  const [selected, setSelected] = useState<Passenger | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeCount = passengers.filter(p => p.status === "Active").length;
  const blockedCount = passengers.filter(p => p.status === "Blocked").length;

  const filtered = useMemo(() => {
    return passengers.filter(p => {
      const term = search.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(term) ||
        p.id.toLowerCase().includes(term) ||
        p.email.toLowerCase().includes(term) ||
        p.phone.includes(term);
      const matchesTab = tab === "All" || p.status === tab;
      const matchesSelect = statusFilter === "All passengers" || p.status === statusFilter;
      return matchesSearch && matchesTab && matchesSelect;
    });
  }, [passengers, search, tab, statusFilter]);

  const exportCSV = () => {
    const rows = [
      ["Name", "Passenger ID", "Email", "Phone", "City", "Joined", "Total rides", "Total spent", "Status"],
      ...filtered.map(p => [p.name, p.id, p.email, p.phone, p.city, p.joined, String(p.rides), String(p.spent), p.status])
    ];
    const csv = rows.map(row => row.map(value => `"${value.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "smartride-passengers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const toggleStatus = (passenger: Passenger) => {
    setPassengers(current => current.map(p =>
      p.id === passenger.id
        ? { ...p, status: p.status === "Active" ? "Blocked" : "Active" }
        : p
    ));
    setSelected(null);
  };

  return (
    <div className={styles.shell}>
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}>
        <Link href="/admin" className={styles.brand}>
          <span className={styles.brandIcon}><CarFront size={20} /></span>
          <span>SmartRide</span>
        </Link>

        <p className={styles.menuLabel}>ADMIN MENU</p>
        <nav className={styles.navigation}>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`${styles.navLink} ${item.label === "Passengers" ? styles.navActive : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.label === "Passengers" && <i />}
              </Link>
            );
          })}
        </nav>

        <div className={styles.adminCard}>
          <div className={styles.adminAvatar}>A</div>
          <strong>Administrator</strong>
          <span>Platform management</span>
          <small><i /> Account active</small>
        </div>
        <Link href="/login" className={styles.logout}><LogOut size={17} /> Logout</Link>
      </aside>

      {sidebarOpen && <button className={styles.overlay} onClick={() => setSidebarOpen(false)} aria-label="Close menu" />}

      <main className={styles.main}>
        <header className={styles.topbar}>
          <button className={styles.menuButton} onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle menu">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className={styles.breadcrumb}>
            <strong>ADMIN PORTAL</strong><ChevronRight size={14} /> Dashboard / Passengers
          </div>
          <div className={styles.account}>
            <Bell size={18} />
            <span className={styles.accountAvatar}>A</span>
            <div><strong>Admin</strong><small>Administrator</small></div>
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>PASSENGER MANAGEMENT</span>
              <h1>Manage your passengers.</h1>
              <p>View passenger accounts, monitor activity and manage access to the SmartRide platform.</p>
            </div>
            <div className={styles.heroIcon}><Users size={30} /></div>
          </section>

          <section className={styles.stats}>
            <article className={styles.statCard}>
              <span className={`${styles.statIcon} ${styles.blue}`}><Users size={20} /></span>
              <div><small>Total passengers</small><strong>{passengers.length}</strong><span>Registered accounts</span></div>
            </article>
            <article className={styles.statCard}>
              <span className={`${styles.statIcon} ${styles.green}`}><CheckCircle2 size={20} /></span>
              <div><small>Active passengers</small><strong>{activeCount}</strong><span>Currently active</span></div>
            </article>
            <article className={styles.statCard}>
              <span className={`${styles.statIcon} ${styles.red}`}><Ban size={20} /></span>
              <div><small>Blocked accounts</small><strong>{blockedCount}</strong><span>Restricted accounts</span></div>
            </article>
            <article className={styles.statCard}>
              <span className={`${styles.statIcon} ${styles.purple}`}><ClipboardList size={20} /></span>
              <div><small>Total rides</small><strong>{passengers.reduce((sum, p) => sum + p.rides, 0)}</strong><span>Across listed passengers</span></div>
            </article>
          </section>

          <section className={styles.directory}>
            <div className={styles.directoryHeader}>
              <div>
                <span className={styles.eyebrow}>PASSENGER DIRECTORY</span>
                <h2>All passengers</h2>
                <p>Search and manage registered passenger accounts.</p>
              </div>
              <button className={styles.exportButton} onClick={exportCSV}><Download size={16} /> Export CSV</button>
            </div>

            <div className={styles.filters}>
              <label className={styles.searchBox}>
                <Search size={17} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, ID, phone or email..." />
                {search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={15} /></button>}
              </label>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option>All passengers</option>
                <option>Active</option>
                <option>Blocked</option>
              </select>
            </div>

            <div className={styles.tabs}>
              {(["All", "Active", "Blocked"] as const).map(item => (
                <button key={item} onClick={() => setTab(item)} className={tab === item ? styles.tabActive : ""}>
                  {item} <span>{item === "All" ? passengers.length : item === "Active" ? activeCount : blockedCount}</span>
                </button>
              ))}
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Passenger</th><th>Passenger ID</th><th>Contact</th><th>Joined date</th>
                    <th>Total rides</th><th>Total spent</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td>
                        <div className={styles.passengerCell}>
                          <span className={styles.personAvatar}>{p.initials}</span>
                          <div><strong>{p.name}</strong><small>{p.city}</small></div>
                        </div>
                      </td>
                      <td><strong className={styles.passengerId}>{p.id}</strong></td>
                      <td><div className={styles.contact}><span>{p.email}</span><small>{p.phone}</small></div></td>
                      <td>{p.joined}</td>
                      <td>{p.rides}</td>
                      <td className={styles.spent}>₹{p.spent.toLocaleString("en-IN")}</td>
                      <td><span className={`${styles.status} ${p.status === "Active" ? styles.statusActive : styles.statusBlocked}`}><i />{p.status}</span></td>
                      <td><button className={styles.viewButton} onClick={() => setSelected(p)}><Eye size={15} /> View</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && <div className={styles.empty}>No passengers found. Try another search.</div>}
            </div>
            <div className={styles.tableFooter}>Showing {filtered.length} of {passengers.length} passengers</div>
          </section>

          <footer className={styles.footer}>© 2026 SmartRide. All rights reserved. <span>✦ Safe journeys</span></footer>
        </div>
      </main>

      {selected && (
        <div className={styles.modalBackdrop} onClick={() => setSelected(null)}>
          <section className={styles.modal} onClick={e => e.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelected(null)} aria-label="Close"><X size={19} /></button>
            <span className={styles.personAvatarLarge}>{selected.initials}</span>
            <h2>{selected.name}</h2>
            <p className={styles.modalId}>{selected.id}</p>
            <div className={styles.detailGrid}>
              <div><small>Email address</small><strong>{selected.email}</strong></div>
              <div><small>Mobile number</small><strong>{selected.phone}</strong></div>
              <div><small>City</small><strong>{selected.city}</strong></div>
              <div><small>Joined date</small><strong>{selected.joined}</strong></div>
              <div><small>Total rides</small><strong>{selected.rides}</strong></div>
              <div><small>Total spent</small><strong>₹{selected.spent.toLocaleString("en-IN")}</strong></div>
            </div>
            <div className={styles.modalActions}>
              <span className={`${styles.status} ${selected.status === "Active" ? styles.statusActive : styles.statusBlocked}`}><i />{selected.status}</span>
              <button className={selected.status === "Active" ? styles.blockButton : styles.unblockButton} onClick={() => toggleStatus(selected)}>
                {selected.status === "Active" ? <><Ban size={15} /> Block account</> : <><CheckCircle2 size={15} /> Unblock account</>}
              </button>
            </div>
            <p className={styles.demoNote}>Demo interface: changes are temporary and are not saved to a server.</p>
          </section>
        </div>
      )}
    </div>
  );
}
