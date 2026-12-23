
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard, Users, CarFront, FileCheck, MapPin, ClipboardList,
  CreditCard, Headphones, ShieldCheck, Tag, ChartNoAxesColumn,
  Settings, LogOut, Bell, Menu, Search, Download, Eye, CheckCircle2,
  XCircle, Clock3, X, ChevronRight
} from "lucide-react";
import styles from "./page.module.css";

type DocumentRecord = {
  id: string;
  name: string;
  riderId: string;
  document: string;
  submitted: string;
  expiry: string;
  status: "Pending" | "Approved" | "Rejected";
};

const initialDocuments: DocumentRecord[] = [
  { id: "DOC-10245", name: "Amit Verma", riderId: "R-10245", document: "Driving Licence", submitted: "04 Dec 2026", expiry: "18 Aug 2028", status: "Pending" },
  { id: "DOC-10244", name: "Rahul Sharma", riderId: "R-10244", document: "Vehicle RC", submitted: "04 Dec 2026", expiry: "12 Jan 2030", status: "Pending" },
  { id: "DOC-10243", name: "Karan Mehta", riderId: "R-10243", document: "Vehicle Insurance", submitted: "03 Dec 2026", expiry: "20 Mar 2027", status: "Approved" },
  { id: "DOC-10242", name: "Neha Singh", riderId: "R-10242", document: "Driving Licence", submitted: "03 Dec 2026", expiry: "15 Nov 2029", status: "Pending" },
  { id: "DOC-10241", name: "Priya Patel", riderId: "R-10241", document: "Vehicle RC", submitted: "02 Dec 2026", expiry: "09 Jun 2031", status: "Approved" },
  { id: "DOC-10240", name: "Sanjay Kumar", riderId: "R-10240", document: "Vehicle Insurance", submitted: "01 Dec 2026", expiry: "Expired", status: "Rejected" },
  { id: "DOC-10239", name: "Rohit Joshi", riderId: "R-10239", document: "Driving Licence", submitted: "30 Nov 2026", expiry: "22 Feb 2029", status: "Pending" },
  { id: "DOC-10238", name: "Vikas Yadav", riderId: "R-10238", document: "Vehicle RC", submitted: "29 Nov 2026", expiry: "17 Jul 2030", status: "Approved" },
];

const menu = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Passengers", href: "/admin/passengers", icon: Users },
  { label: "Riders", href: "/admin/riders", icon: CarFront },
  { label: "Document Verification", href: "/admin/documents", icon: FileCheck },
  { label: "Ride Management", href: "/admin/rides", icon: MapPin },
  { label: "Bookings", href: "/admin/bookings", icon: ClipboardList },
  { label: "Payments & Commission", href: "/admin/payments", icon: CreditCard },
  { label: "Complaints & Support", href: "/admin/support", icon: Headphones },
  { label: "SOS & Safety", href: "/admin/safety", icon: ShieldCheck },
  { label: "Offers & Promo Codes", href: "/admin/offers", icon: Tag },
  { label: "Reports & Analytics", href: "/admin/reports", icon: ChartNoAxesColumn },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState(initialDocuments);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<DocumentRecord | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const counts = {
    All: documents.length,
    Pending: documents.filter((d) => d.status === "Pending").length,
    Approved: documents.filter((d) => d.status === "Approved").length,
    Rejected: documents.filter((d) => d.status === "Rejected").length,
  };

  const filtered = useMemo(() => documents.filter((d) => {
    const matchesTab = activeTab === "All" || d.status === activeTab;
    const q = search.toLowerCase();
    const matchesSearch = [d.name, d.riderId, d.id, d.document].some((v) =>
      v.toLowerCase().includes(q)
    );
    return matchesTab && matchesSearch;
  }), [documents, activeTab, search]);

  function updateStatus(id: string, status: DocumentRecord["status"]) {
    setDocuments((current) =>
      current.map((d) => d.id === id ? { ...d, status } : d)
    );
    setSelected(null);
  }

  function exportCSV() {
    const rows = [
      ["Document ID", "Rider", "Rider ID", "Document", "Submitted", "Expiry", "Status"],
      ...filtered.map((d) => [d.id, d.name, d.riderId, d.document, d.submitted, d.expiry, d.status]),
    ];
    const csv = rows.map((row) => row.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "smartride-document-verification.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.shell}>
      {mobileOpen && <button className={styles.overlay} onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ""}`}>
        <Link href="/admin" className={styles.brand}>
          <span className={styles.brandIcon}><CarFront size={19} /></span>
          SmartRide
        </Link>
        <p className={styles.menuLabel}>ADMIN MENU</p>
        <nav className={styles.navigation}>
          {menu.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setMobileOpen(false)}
              className={`${styles.navLink} ${href === "/admin/documents" ? styles.navActive : ""}`}>
              <Icon size={15} /> <span>{label}</span>
              {href === "/admin/documents" && <i />}
            </Link>
          ))}
        </nav>
        <div className={styles.adminCard}>
          <div className={styles.adminAvatar}>A</div>
          <strong>Administrator</strong>
          <span>Platform management</span>
          <small><i /> Account active</small>
        </div>
        <Link href="/login" className={styles.logout}><LogOut size={15} /> Logout</Link>
      </aside>

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <button className={styles.menuButton} onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={19} /></button>
            <strong>ADMIN PORTAL</strong><ChevronRight size={13} /> Dashboard / Document Verification
          </div>
          <div className={styles.account}>
            <Bell size={17} />
            <span className={styles.accountAvatar}>A</span>
            <div><strong>Admin</strong><small>Administrator</small></div>
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>RIDER DOCUMENTS</span>
              <h1>Verify rider documents.</h1>
              <p>Review driving licences, vehicle registrations and insurance documents before riders go online.</p>
            </div>
            <div className={styles.heroIcon}><FileCheck size={27} /></div>
          </section>

          <section className={styles.stats}>
            <article className={styles.statCard}>
              <span className={`${styles.statIcon} ${styles.blue}`}><FileCheck size={20} /></span>
              <div><small>Total documents</small><strong>{counts.All}</strong><span>Submitted documents</span></div>
            </article>
            <article className={styles.statCard}>
              <span className={`${styles.statIcon} ${styles.amber}`}><Clock3 size={20} /></span>
              <div><small>Pending review</small><strong>{counts.Pending}</strong><span>Awaiting verification</span></div>
            </article>
            <article className={styles.statCard}>
              <span className={`${styles.statIcon} ${styles.green}`}><CheckCircle2 size={20} /></span>
              <div><small>Approved documents</small><strong>{counts.Approved}</strong><span>Successfully verified</span></div>
            </article>
            <article className={styles.statCard}>
              <span className={`${styles.statIcon} ${styles.red}`}><XCircle size={20} /></span>
              <div><small>Rejected documents</small><strong>{counts.Rejected}</strong><span>Need resubmission</span></div>
            </article>
          </section>

          <section className={styles.directory}>
            <div className={styles.directoryHeader}>
              <div>
                <span className={styles.eyebrow}>VERIFICATION QUEUE</span>
                <h2>Rider document directory</h2>
                <p>Check submitted documents and update their verification status.</p>
              </div>
              <button className={styles.exportButton} onClick={exportCSV}><Download size={14} /> Export CSV</button>
            </div>

            <div className={styles.filters}>
              <div className={styles.searchBox}>
                <Search size={16} />
                <input value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by rider, document ID or document type..." />
              </div>
            </div>

            <div className={styles.tabs}>
              {(["All", "Pending", "Approved", "Rejected"] as const).map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={activeTab === tab ? styles.tabActive : ""}>
                  {tab} <span>{counts[tab]}</span>
                </button>
              ))}
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead><tr>
                  <th>Rider</th><th>Document ID</th><th>Document type</th>
                  <th>Submitted date</th><th>Expiry date</th><th>Status</th><th>Action</th>
                </tr></thead>
                <tbody>
                  {filtered.map((doc) => (
                    <tr key={doc.id}>
                      <td><div className={styles.riderCell}>
                        <span className={styles.avatar}>{doc.name.split(" ").map((n) => n[0]).join("")}</span>
                        <div><strong>{doc.name}</strong><small>{doc.riderId}</small></div>
                      </div></td>
                      <td className={styles.docId}>{doc.id}</td>
                      <td>{doc.document}</td>
                      <td>{doc.submitted}</td>
                      <td className={doc.expiry === "Expired" ? styles.expired : ""}>{doc.expiry}</td>
                      <td><span className={`${styles.status} ${styles[doc.status.toLowerCase()]}`}><i />{doc.status}</span></td>
                      <td><button className={styles.viewButton} onClick={() => setSelected(doc)}><Eye size={13} /> Review</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && <div className={styles.empty}>No documents found matching your search.</div>}
            </div>
            <div className={styles.tableFooter}>Showing {filtered.length} of {documents.length} documents</div>
          </section>

          <footer className={styles.footer}><span>© 2026 SmartRide. All rights reserved.</span><span>✦ Safe journeys</span></footer>
        </div>
      </main>

      {selected && (
        <div className={styles.modalBackdrop} onClick={() => setSelected(null)}>
          <section className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelected(null)} aria-label="Close"><X size={17} /></button>
            <span className={styles.eyebrow}>DOCUMENT REVIEW</span>
            <h2>{selected.document}</h2>
            <p className={styles.modalSub}>Review the rider's submitted document information.</p>
            <div className={styles.detailGrid}>
              <div><small>Rider name</small><strong>{selected.name}</strong></div>
              <div><small>Rider ID</small><strong>{selected.riderId}</strong></div>
              <div><small>Document ID</small><strong>{selected.id}</strong></div>
              <div><small>Submitted date</small><strong>{selected.submitted}</strong></div>
              <div><small>Expiry date</small><strong>{selected.expiry}</strong></div>
              <div><small>Current status</small><strong>{selected.status}</strong></div>
            </div>
            <div className={styles.demoNotice}>Demo interface: document image preview and backend verification will be connected in a later phase.</div>
            <div className={styles.modalActions}>
              <button className={styles.rejectButton} onClick={() => updateStatus(selected.id, "Rejected")}><XCircle size={15} /> Reject</button>
              <button className={styles.approveButton} onClick={() => updateStatus(selected.id, "Approved")}><CheckCircle2 size={15} /> Approve document</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
