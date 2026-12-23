
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import styles from "./page.module.css";

type PaymentStatus = "Paid" | "Pending" | "Refunded";
type PaymentType = "Ride Payment" | "Rider Payout" | "Commission";

type Payment = {
  id: string;
  bookingId: string;
  customer: string;
  rider: string;
  date: string;
  method: string;
  type: PaymentType;
  amount: number;
  commission: number;
  status: PaymentStatus;
};

const initialPayments: Payment[] = [
  {
    id: "TXN-5001",
    bookingId: "BK-10245",
    customer: "Rahul Sharma",
    rider: "Amit Verma",
    date: "04 Dec 2026",
    method: "UPI",
    type: "Ride Payment",
    amount: 245,
    commission: 24.5,
    status: "Paid",
  },
  {
    id: "TXN-5002",
    bookingId: "BK-10244",
    customer: "Priya Patel",
    rider: "Rahul Sharma",
    date: "04 Dec 2026",
    method: "Card",
    type: "Ride Payment",
    amount: 185,
    commission: 18.5,
    status: "Paid",
  },
  {
    id: "TXN-5003",
    bookingId: "BK-10243",
    customer: "Amit Verma",
    rider: "Karan Mehta",
    date: "04 Dec 2026",
    method: "Cash",
    type: "Ride Payment",
    amount: 125,
    commission: 12.5,
    status: "Pending",
  },
  {
    id: "TXN-5004",
    bookingId: "BK-10242",
    customer: "Neha Singh",
    rider: "Sanjay Kumar",
    date: "03 Dec 2026",
    method: "UPI",
    type: "Ride Payment",
    amount: 165,
    commission: 16.5,
    status: "Refunded",
  },
  {
    id: "TXN-5005",
    bookingId: "BK-10241",
    customer: "Karan Mehta",
    rider: "Amit Verma",
    date: "03 Dec 2026",
    method: "UPI",
    type: "Ride Payment",
    amount: 95,
    commission: 9.5,
    status: "Paid",
  },
  {
    id: "TXN-5006",
    bookingId: "BK-10240",
    customer: "Sneha Joshi",
    rider: "Rahul Sharma",
    date: "03 Dec 2026",
    method: "Wallet",
    type: "Ride Payment",
    amount: 145,
    commission: 14.5,
    status: "Paid",
  },
  {
    id: "TXN-5007",
    bookingId: "BK-10239",
    customer: "Rohit Joshi",
    rider: "Vikas Yadav",
    date: "02 Dec 2026",
    method: "UPI",
    type: "Ride Payment",
    amount: 210,
    commission: 21,
    status: "Pending",
  },
  {
    id: "TXN-5008",
    bookingId: "BK-10238",
    customer: "Vikas Yadav",
    rider: "Karan Mehta",
    date: "02 Dec 2026",
    method: "Card",
    type: "Ride Payment",
    amount: 320,
    commission: 32,
    status: "Refunded",
  },
];

const tabs = ["All", "Paid", "Pending", "Refunded"];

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

function money(value: number) {
  return `₹${value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState(initialPayments);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const counts = useMemo(
    () => ({
      All: payments.length,
      Paid: payments.filter((p) => p.status === "Paid").length,
      Pending: payments.filter((p) => p.status === "Pending").length,
      Refunded: payments.filter((p) => p.status === "Refunded").length,
    }),
    [payments]
  );

  const paidPayments = payments.filter((p) => p.status === "Paid");

  const totalCollection = paidPayments.reduce(
    (sum, p) => sum + p.amount,
    0
  );

  const totalCommission = paidPayments.reduce(
    (sum, p) => sum + p.commission,
    0
  );

  const pendingAmount = payments
    .filter((p) => p.status === "Pending")
    .reduce((sum, p) => sum + p.amount, 0);

  const filteredPayments = payments.filter((payment) => {
    const matchesTab =
      activeTab === "All" || payment.status === activeTab;

    const query = search.toLowerCase();

    const matchesSearch = [
      payment.id,
      payment.bookingId,
      payment.customer,
      payment.rider,
      payment.method,
      payment.type,
    ].some((value) => value.toLowerCase().includes(query));

    return matchesTab && matchesSearch;
  });

  const exportCSV = () => {
    const headers = [
      "Transaction ID",
      "Booking ID",
      "Customer",
      "Rider",
      "Date",
      "Payment Method",
      "Type",
      "Amount",
      "Commission",
      "Status",
    ];

    const rows = filteredPayments.map((p) => [
      p.id,
      p.bookingId,
      p.customer,
      p.rider,
      p.date,
      p.method,
      p.type,
      p.amount,
      p.commission,
      p.status,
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
    link.download = "smartride-payments.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const updatePaymentStatus = (status: PaymentStatus) => {
    if (!selectedPayment) return;

    setPayments((current) =>
      current.map((payment) =>
        payment.id === selectedPayment.id
          ? { ...payment, status }
          : payment
      )
    );

    setSelectedPayment((current) =>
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
                item.href === "/admin/payments"
                  ? styles.navActive
                  : ""
              }`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
              {item.href === "/admin/payments" && <i />}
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
            <span>Dashboard / Payments</span>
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
                PAYMENT MANAGEMENT
              </span>
              <h1>Payments & commission.</h1>
              <p>
                Track collections, monitor platform commission
                and review rider payment transactions.
              </p>
            </div>
            <div className={styles.heroIcon}>₹</div>
          </div>

          <div className={styles.stats}>
            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.blue}`}>₹</div>
              <div>
                <small>Total collection</small>
                <strong>{money(totalCollection)}</strong>
                <span>From paid transactions</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.green}`}>%</div>
              <div>
                <small>Platform commission</small>
                <strong>{money(totalCommission)}</strong>
                <span>10% demo commission</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.amber}`}>◷</div>
              <div>
                <small>Pending payments</small>
                <strong>{money(pendingAmount)}</strong>
                <span>Awaiting payment</span>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.purple}`}>⇄</div>
              <div>
                <small>Total transactions</small>
                <strong>{counts.All}</strong>
                <span>{counts.Paid} paid transactions</span>
              </div>
            </div>
          </div>

          <section className={styles.directory}>
            <div className={styles.directoryHeader}>
              <div>
                <span className={styles.eyebrow}>
                  TRANSACTION DIRECTORY
                </span>
                <h2>All transactions</h2>
                <p>
                  Review payment records and manage transaction status.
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
                placeholder="Search transaction, booking, customer or rider..."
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
                    <th>TRANSACTION ID</th>
                    <th>BOOKING ID</th>
                    <th>CUSTOMER / RIDER</th>
                    <th>DATE</th>
                    <th>METHOD</th>
                    <th>TYPE</th>
                    <th>AMOUNT</th>
                    <th>COMMISSION</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td className={styles.transactionId}>
                        {payment.id}
                      </td>

                      <td className={styles.bookingId}>
                        {payment.bookingId}
                      </td>

                      <td>
                        <div className={styles.personCell}>
                          <strong>{payment.customer}</strong>
                          <small>Rider: {payment.rider}</small>
                        </div>
                      </td>

                      <td>{payment.date}</td>
                      <td>{payment.method}</td>
                      <td>{payment.type}</td>

                      <td className={styles.amount}>
                        {money(payment.amount)}
                      </td>

                      <td className={styles.commission}>
                        {money(payment.commission)}
                      </td>

                      <td>
                        <span
                          className={`${styles.status} ${
                            styles[payment.status.toLowerCase()]
                          }`}
                        >
                          <i />
                          {payment.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className={styles.viewButton}
                          onClick={() => setSelectedPayment(payment)}
                        >
                          ◉ View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredPayments.length === 0 && (
                    <tr>
                      <td colSpan={10} className={styles.empty}>
                        No transactions found. Try another search or filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.tableFooter}>
              Showing {filteredPayments.length} of {payments.length} transactions
            </div>
          </section>

          <footer className={styles.footer}>
            <span>© 2026 SmartRide. All rights reserved.</span>
            <span>✦ Safe journeys.</span>
          </footer>
        </section>
      </main>

      {selectedPayment && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSelectedPayment(null)}
        >
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className={styles.closeButton}
              onClick={() => setSelectedPayment(null)}
            >
              ✕
            </button>

            <span className={styles.eyebrow}>
              TRANSACTION DETAILS
            </span>
            <h2>{selectedPayment.id}</h2>
            <p className={styles.modalSub}>
              Complete payment information
            </p>

            <div className={styles.detailGrid}>
              <div>
                <small>Booking ID</small>
                <strong>{selectedPayment.bookingId}</strong>
              </div>
              <div>
                <small>Customer</small>
                <strong>{selectedPayment.customer}</strong>
              </div>
              <div>
                <small>Rider</small>
                <strong>{selectedPayment.rider}</strong>
              </div>
              <div>
                <small>Transaction date</small>
                <strong>{selectedPayment.date}</strong>
              </div>
              <div>
                <small>Payment method</small>
                <strong>{selectedPayment.method}</strong>
              </div>
              <div>
                <small>Transaction type</small>
                <strong>{selectedPayment.type}</strong>
              </div>
              <div>
                <small>Payment amount</small>
                <strong>{money(selectedPayment.amount)}</strong>
              </div>
              <div>
                <small>Platform commission</small>
                <strong>{money(selectedPayment.commission)}</strong>
              </div>
              <div>
                <small>Payment status</small>
                <strong>{selectedPayment.status}</strong>
              </div>
            </div>

            <div className={styles.modalActions}>
              <button
                className={styles.closeModalButton}
                onClick={() => setSelectedPayment(null)}
              >
                Close
              </button>

              {selectedPayment.status === "Pending" && (
                <button
                  className={styles.confirmButton}
                  onClick={() => updatePaymentStatus("Paid")}
                >
                  Mark as paid
                </button>
              )}

              {selectedPayment.status === "Paid" && (
                <button
                  className={styles.refundButton}
                  onClick={() => updatePaymentStatus("Refunded")}
                >
                  Mark as refunded
                </button>
              )}
            </div>

            <p className={styles.demoNote}>
              Demo mode: Transaction status changes are temporary
              and are not saved to a database. No real payment or
              refund is processed.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
