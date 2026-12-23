"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "./AdminSection.module.css";

export type AdminStat = {
  label: string;
  value: string;
  note: string;
  icon: string;
  tone: "blue" | "green" | "amber" | "purple";
};

export type AdminColumn = {
  key: string;
  label: string;
};

export type AdminSectionConfig = {
  activeHref: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: string;
  directoryTitle: string;
  directoryDescription: string;
  stats: AdminStat[];
  columns: AdminColumn[];
  rows: Record<string, string | number>[];
  tabs?: string[];
  statusKey?: string;
  searchPlaceholder?: string;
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

function downloadCsv(rows: Record<string, string | number>[], columns: AdminColumn[]) {
  const header = columns.map((column) => column.label);
  const data = rows.map((row) => columns.map((column) => row[column.key] ?? ""));
  const csv = [header, ...data]
    .map((line) =>
      line.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "smartride-admin-export.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function AdminSection({ config }: { config: AdminSectionConfig }) {
  const [rows, setRows] = useState(config.rows);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Record<string, string | number> | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { All: rows.length };
    rows.forEach((row) => {
      if (config.statusKey) {
        const status = String(row[config.statusKey] ?? "");
        counts[status] = (counts[status] ?? 0) + 1;
      }
    });
    return counts;
  }, [rows, config.statusKey]);

  const tabs = config.tabs ?? ["All", ...Object.keys(statusCounts).filter((key) => key !== "All")];

  const filteredRows = rows.filter((row) => {
    const matchesTab =
      activeTab === "All" ||
      !config.statusKey ||
      String(row[config.statusKey] ?? "") === activeTab;
    const matchesSearch = Object.values(row).some((value) =>
      String(value).toLowerCase().includes(search.toLowerCase())
    );
    return matchesTab && matchesSearch;
  });

  const updateSelectedStatus = (newStatus: string) => {
    if (!selected || !config.statusKey) return;
    const identityKey = config.columns[0]?.key;
    setRows((current) =>
      current.map((row) =>
        row[identityKey] === selected[identityKey]
          ? { ...row, [config.statusKey as string]: newStatus }
          : row
      )
    );
    setSelected({ ...selected, [config.statusKey]: newStatus });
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

      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}>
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
              className={`${styles.navLink} ${item.href === config.activeHref ? styles.navActive : ""}`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
              {item.href === config.activeHref && <i />}
            </Link>
          ))}
        </nav>
        <div className={styles.adminCard}>
          <div className={styles.adminAvatar}>A</div>
          <strong>Administrator</strong>
          <span>Platform management</span>
          <small><i /> Account active</small>
        </div>
        <Link href="/login" className={styles.logout}>↪ Logout</Link>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <button className={styles.menuButton} onClick={() => setSidebarOpen(true)} aria-label="Open navigation">☰</button>
            <strong>ADMIN PORTAL</strong>
            <span>›</span>
            <span>Dashboard / {config.title}</span>
          </div>
          <div className={styles.account}>
            <div className={styles.accountAvatar}>A</div>
            <div><strong>Admin</strong><small>Administrator</small></div>
          </div>
        </header>

        <section className={styles.content}>
          <div className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>{config.eyebrow}</span>
              <h1>{config.title}</h1>
              <p>{config.description}</p>
            </div>
            <div className={styles.heroIcon}>{config.icon}</div>
          </div>

          <div className={styles.stats}>
            {config.stats.map((stat) => (
              <div className={styles.statCard} key={stat.label}>
                <div className={`${styles.statIcon} ${styles[stat.tone]}`}>{stat.icon}</div>
                <div>
                  <small>{stat.label}</small>
                  <strong>{stat.value}</strong>
                  <span>{stat.note}</span>
                </div>
              </div>
            ))}
          </div>

          <section className={styles.directory}>
            <div className={styles.directoryHeader}>
              <div>
                <span className={styles.eyebrow}>MANAGEMENT DIRECTORY</span>
                <h2>{config.directoryTitle}</h2>
                <p>{config.directoryDescription}</p>
              </div>
              <button className={styles.exportButton} onClick={() => downloadCsv(filteredRows, config.columns)}>
                ⇩ Export CSV
              </button>
            </div>

            <div className={styles.searchBox}>
              <span>⌕</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={config.searchPlaceholder ?? "Search records..."}
              />
              {search && <button onClick={() => setSearch("")}>✕</button>}
            </div>

            <div className={styles.tabs}>
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={activeTab === tab ? styles.tabActive : ""}
                >
                  {tab}<span>{statusCounts[tab] ?? rows.length}</span>
                </button>
              ))}
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {config.columns.map((column) => <th key={column.key}>{column.label}</th>)}
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row, index) => (
                    <tr key={`${String(row[config.columns[0]?.key] ?? "row")}-${index}`}>
                      {config.columns.map((column) => {
                        const value = String(row[column.key] ?? "—");
                        const isStatus = column.key === config.statusKey;
                        const statusClass = value.toLowerCase().replace(/\s+/g, "");
                        return (
                          <td key={column.key}>
                            {isStatus ? (
                              <span className={`${styles.status} ${styles[statusClass] ?? ""}`}>
                                <i />{value}
                              </span>
                            ) : value}
                          </td>
                        );
                      })}
                      <td><button className={styles.viewButton} onClick={() => setSelected(row)}>◉ View</button></td>
                    </tr>
                  ))}
                  {filteredRows.length === 0 && (
                    <tr><td colSpan={config.columns.length + 1} className={styles.empty}>No records found. Try another search or filter.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className={styles.tableFooter}>
              Showing {filteredRows.length} of {rows.length} records
            </div>
          </section>

          <footer className={styles.footer}>
            <span>© 2026 SmartRide. All rights reserved.</span>
            <span>✦ Safe journeys.</span>
          </footer>
        </section>
      </main>

      {selected && (
        <div className={styles.modalBackdrop} onClick={() => setSelected(null)}>
          <section className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelected(null)}>✕</button>
            <span className={styles.eyebrow}>RECORD DETAILS</span>
            <h2>{String(selected[config.columns[0]?.key] ?? "Details")}</h2>
            <p className={styles.modalSub}>Review the information below.</p>
            <div className={styles.detailGrid}>
              {config.columns.map((column) => (
                <div key={column.key}>
                  <small>{column.label}</small>
                  <strong>{String(selected[column.key] ?? "—")}</strong>
                </div>
              ))}
            </div>
            {config.statusKey && (
              <div className={styles.modalActions}>
                {String(selected[config.statusKey]).toLowerCase() === "pending" && (
                  <button className={styles.confirmButton} onClick={() => updateSelectedStatus("Resolved")}>Mark resolved</button>
                )}
                <button className={styles.closeModalButton} onClick={() => setSelected(null)}>Close</button>
              </div>
            )}
            {!config.statusKey && (
              <div className={styles.modalActions}>
                <button className={styles.closeModalButton} onClick={() => setSelected(null)}>Close</button>
              </div>
            )}
            <p className={styles.demoNote}>Demo mode: changes are temporary and are not saved to a database.</p>
          </section>
        </div>
      )}
    </div>
  );
}
