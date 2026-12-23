
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Download,
  Search,
  CheckCircle2,
  Clock3,
  X,
  ShieldCheck,
  History,
  RefreshCw,
  Plus,
  LockKeyhole,
  CarFront,
  LayoutDashboard,
  CalendarCheck,
  UserRound,
  Headset,
  Menu,
  LogOut,
} from "lucide-react";
import styles from "./page.module.css";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const navigation = [
  { label: "Dashboard", href: "/passenger", icon: LayoutDashboard },
  { label: "Find a Ride", href: "/passenger/search", icon: Search },
  { label: "My Bookings", href: "/passenger/bookings", icon: CalendarCheck },
  { label: "Ride History", href: "/passenger/history", icon: History },
  { label: "My Wallet", href: "/passenger/wallet", icon: Wallet },
  { label: "My Profile", href: "/passenger/profile", icon: UserRound },
  { label: "Help & Support", href: "/passenger/support", icon: Headset },
];

type WalletData = {
  id: string;
  user_id: string;
  balance: number;
  total_credited: number;
  total_debited: number;
  currency: string;
  status: string;
  created_at: string;
};

type TransactionApi = {
  id: string;
  transaction_type: string;
  amount: number;
  balance_after: number;
  reference?: string | null;
  description?: string | null;
  status: string;
  created_at: string;
};

type Transaction = {
  id: string;
  title: string;
  description: string;
  date: string;
  amount: number;
  type: "credit" | "debit";
  status: string;
};

type WalletTopUpOrder = {
  top_up_id: string;
  amount: number;
  currency: string;
  razorpay_key_id: string;
  razorpay_order_id: string;
  status: string;
};

type RazorpaySuccessResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayFailureResponse = {
  error?: {
    description?: string;
    reason?: string;
  };
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  theme?: { color: string };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: { ondismiss?: () => void };
};

type RazorpayInstance = {
  open: () => void;
  on: (
    event: string,
    callback: (response: RazorpayFailureResponse) => void
  ) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function formatDate(value: string) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function readApiError(data: unknown, fallback: string) {
  if (typeof data === "object" && data !== null && "detail" in data) {
    const detail = (data as { detail?: unknown }).detail;
    if (typeof detail === "string") return detail;
  }
  return fallback;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }

    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function PassengerWalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState("500");
  const [topUpBusy, setTopUpBusy] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem("smartride_access_token");
    sessionStorage.removeItem("smartride_user");
    window.location.href = "/login";
  };

  const loadWallet = useCallback(async () => {
    const token = sessionStorage.getItem("smartride_access_token");

    if (!token) {
      setError("Please login again to access your wallet.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const [walletResponse, transactionResponse] = await Promise.all([
        fetch(`${API_URL}/api/v1/wallet/`, { headers }),
        fetch(`${API_URL}/api/v1/wallet/transactions?skip=0&limit=100`, {
          headers,
        }),
      ]);

      if (
        walletResponse.status === 401 ||
        walletResponse.status === 403 ||
        transactionResponse.status === 401 ||
        transactionResponse.status === 403
      ) {
        setError("Your session has expired. Please login again.");
        return;
      }

      const walletData = await walletResponse.json();

      if (!walletResponse.ok) {
        throw new Error(readApiError(walletData, "Unable to load wallet."));
      }

      setWallet(walletData as WalletData);

      if (transactionResponse.ok) {
        const transactionData = await transactionResponse.json();
        const rows: TransactionApi[] = Array.isArray(transactionData)
          ? transactionData
          : Array.isArray(transactionData?.items)
            ? transactionData.items
            : Array.isArray(transactionData?.transactions)
              ? transactionData.transactions
              : [];

        setTransactions(
          rows.map((item) => {
            const transactionType = String(
              item.transaction_type || ""
            ).toLowerCase();

            const isCredit =
              transactionType.includes("credit") ||
              transactionType.includes("top_up") ||
              transactionType.includes("refund");

            return {
              id: item.id,
              title: item.description || (isCredit ? "Wallet Credit" : "Wallet Debit"),
              description: item.reference || item.description || "Wallet transaction",
              date: item.created_at,
              amount: Number(item.amount || 0),
              type: isCredit ? "credit" : "debit",
              status: item.status || "completed",
            };
          })
        );
      } else {
        setTransactions([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Wallet load nahi ho paya. Backend connection check karein."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesFilter =
        activeFilter === "all" || transaction.type === activeFilter;

      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        transaction.id.toLowerCase().includes(query) ||
        transaction.title.toLowerCase().includes(query) ||
        transaction.description.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [transactions, activeFilter, search]);

  const balance = Number(wallet?.balance || 0);
  const totalAdded = Number(wallet?.total_credited || 0);
  const totalSpent = Number(wallet?.total_debited || 0);

  const exportCSV = () => {
    const rows = [
      ["Transaction ID", "Description", "Date", "Type", "Amount", "Status"],
      ...filteredTransactions.map((item) => [
        item.id,
        item.description,
        formatDate(item.date),
        item.type,
        item.amount.toString(),
        item.status,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "smartride-wallet-transactions.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const startWalletTopUp = async () => {
    const amount = Number(topUpAmount);

    if (!Number.isFinite(amount) || amount < 10 || amount > 50000) {
      setError("Please enter an amount between ₹10 and ₹50,000.");
      return;
    }

    const token = sessionStorage.getItem("smartride_access_token");

    if (!token) {
      setError("Please login again to add money.");
      return;
    }

    setTopUpBusy(true);
    setError("");
    setNotice("");

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error("Razorpay checkout load nahi ho paya.");
      }

      const orderResponse = await fetch(`${API_URL}/api/v1/wallet/top-ups`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount }),
      });

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(readApiError(orderData, "Unable to create top-up order."));
      }

      const order = orderData as WalletTopUpOrder;

      const options: RazorpayOptions = {
        key: order.razorpay_key_id,
        amount: Math.round(Number(order.amount) * 100),
        currency: order.currency || "INR",
        name: "SmartRide",
        description: "Wallet Top-up",
        order_id: order.razorpay_order_id,
        theme: { color: "#2878ed" },

        handler: async (response) => {
          try {
            const verifyResponse = await fetch(
              `${API_URL}/api/v1/wallet/top-ups/verify`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  top_up_id: order.top_up_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                readApiError(verifyData, "Payment verification failed.")
              );
            }

            if (
              verifyData?.status &&
              String(verifyData.status).toLowerCase() !== "success"
            ) {
              throw new Error("Payment verification is not successful yet.");
            }

            setNotice("Money successfully added to your wallet.");
            setShowTopUpModal(false);
            await loadWallet();
          } catch (verifyError) {
            setError(
              verifyError instanceof Error
                ? verifyError.message
                : "Payment verification failed."
            );
          } finally {
            setTopUpBusy(false);
          }
        },

        modal: {
          ondismiss: () => {
            setTopUpBusy(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setError(
          response.error?.description || "Payment failed. Please try again."
        );
        setTopUpBusy(false);
      });

      razorpay.open();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to start wallet top-up."
      );
      setTopUpBusy(false);
    }
  };

  return (
    <div className={styles.dashboard}>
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
            const active = item.href === "/passenger/wallet";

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
          <LogOut size={18} />
          Logout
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
          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setMobileMenu(true)}
            aria-label="Open passenger menu"
          >
            <Menu size={22} />
          </button>

          <Link href="/passenger" className={styles.backLink}>
            Dashboard
          </Link>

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
              <div className={styles.eyebrow}>PASSENGER ACCOUNT</div>
              <h1>My Wallet</h1>
              <p>Manage your SmartRide balance and transactions.</p>
            </div>
            <div className={styles.heroIcon}>
              <Wallet size={29} />
            </div>
          </section>

          {notice && (
            <div className={styles.notice}>
              <CheckCircle2 size={18} />
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss">
                <X size={17} />
              </button>
            </div>
          )}

          {error && (
            <div className={styles.error}>
              <span>{error}</span>
              <button onClick={() => setError("")} aria-label="Dismiss">
                <X size={17} />
              </button>
            </div>
          )}

          <section className={styles.balanceCard}>
            <div className={styles.balanceTop}>
              <div>
                <div className={styles.balanceLabel}>AVAILABLE BALANCE</div>
                <h2>{loading ? "Loading..." : formatMoney(balance)}</h2>
              </div>
              <div className={styles.balanceIcon}>
                <Wallet size={27} />
              </div>
            </div>

            <div className={styles.balanceBottom}>
              <span>
                <LockKeyhole size={14} />
                Your wallet is secure
              </span>
              <button
                type="button"
                className={styles.addButton}
                onClick={() => {
                  setError("");
                  setShowTopUpModal(true);
                }}
              >
                <Plus size={17} />
                Add Money
              </button>
            </div>
          </section>

          <section className={styles.stats}>
            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.greenIcon}`}>
                <ArrowDownLeft size={20} />
              </div>
              <div>
                <span>Total Added</span>
                <strong>{formatMoney(totalAdded)}</strong>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.orangeIcon}`}>
                <ArrowUpRight size={20} />
              </div>
              <div>
                <span>Total Spent</span>
                <strong>{formatMoney(totalSpent)}</strong>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.purpleIcon}`}>
                <History size={20} />
              </div>
              <div>
                <span>Transactions</span>
                <strong>{transactions.length}</strong>
              </div>
            </div>
          </section>

          <section className={styles.paymentInfo}>
            <div className={styles.paymentHeading}>
              <div className={styles.paymentIcon}>
                <ShieldCheck size={22} />
              </div>
              <div>
                <h3>Secure Wallet Payments</h3>
                <p>
                  Add money securely using Razorpay payment checkout.
                </p>
              </div>
            </div>
            <button
              type="button"
              className={styles.addButton}
              onClick={() => setShowTopUpModal(true)}
            >
              <Plus size={17} />
              Add Money
            </button>
          </section>

          <section className={styles.transactionSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Transaction History</h2>
                <p>Track all your wallet activity.</p>
              </div>
              <button
                type="button"
                className={styles.exportButton}
                onClick={exportCSV}
                disabled={filteredTransactions.length === 0}
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>

            <div className={styles.toolbar}>
              <div className={styles.filters}>
                {["all", "credit", "debit"].map((filter) => (
                  <button
                    type="button"
                    key={filter}
                    className={`${styles.filterButton} ${
                      activeFilter === filter ? styles.activeFilter : ""
                    }`}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter === "all"
                      ? "All"
                      : filter === "credit"
                        ? "Money Added"
                        : "Money Spent"}
                  </button>
                ))}
              </div>

              <div className={styles.searchBox}>
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>

            <div className={styles.transactionList}>
              {loading ? (
                <div className={styles.emptyState}>
                  <RefreshCw size={25} />
                  <p>Loading transactions...</p>
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className={styles.emptyState}>
                  <Wallet size={30} />
                  <h3>No transactions found</h3>
                  <p>Your wallet transactions will appear here.</p>
                </div>
              ) : (
                filteredTransactions.map((transaction) => (
                  <div
                    className={styles.transactionRow}
                    key={transaction.id}
                  >
                    <div
                      className={`${styles.transactionIcon} ${
                        transaction.type === "credit"
                          ? styles.creditIcon
                          : styles.debitIcon
                      }`}
                    >
                      {transaction.type === "credit" ? (
                        <ArrowDownLeft size={19} />
                      ) : (
                        <ArrowUpRight size={19} />
                      )}
                    </div>

                    <div className={styles.transactionDetails}>
                      <strong>{transaction.title}</strong>
                      <span>{transaction.description}</span>
                      <small>{formatDate(transaction.date)}</small>
                    </div>

                    <div className={styles.transactionRight}>
                      <strong
                        className={
                          transaction.type === "credit"
                            ? styles.creditAmount
                            : styles.debitAmount
                        }
                      >
                        {transaction.type === "credit" ? "+" : "-"}
                        {formatMoney(transaction.amount)}
                      </strong>
                      <span className={styles.status}>
                        {transaction.status.toLowerCase() === "success" ||
                        transaction.status.toLowerCase() === "completed" ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <Clock3 size={13} />
                        )}
                        {transaction.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className={styles.resultCount}>
              Showing {filteredTransactions.length} of {transactions.length}{" "}
              transactions
            </div>
          </section>

          <div className={styles.securityNote}>
            <ShieldCheck size={19} />
            <div>
              <strong>Your payments are protected</strong>
              <p>
                SmartRide uses secure payment verification for wallet
                transactions.
              </p>
            </div>
          </div>

          <footer className={styles.footer}>
            © {new Date().getFullYear()} SmartRide. All rights reserved.
          </footer>
        </main>
      </div>

      {showTopUpModal && (
        <div className={styles.modalBackdrop}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="topup-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <h2 id="topup-title">Add Money to Wallet</h2>
                <p>Choose an amount to continue securely.</p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setShowTopUpModal(false)}
                disabled={topUpBusy}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <label className={styles.amountLabel} htmlFor="topup-amount">
              Enter Amount (₹)
            </label>

            <input
              id="topup-amount"
              className={styles.amountInput}
              type="number"
              min="10"
              max="50000"
              step="1"
              value={topUpAmount}
              onChange={(event) => setTopUpAmount(event.target.value)}
              placeholder="Enter amount"
            />

            <div className={styles.quickAmounts}>
              {[500, 1000, 2000, 5000].map((amount) => (
                <button
                  type="button"
                  key={amount}
                  className={
                    Number(topUpAmount) === amount
                      ? styles.selectedAmount
                      : ""
                  }
                  onClick={() => setTopUpAmount(String(amount))}
                >
                  ₹{amount.toLocaleString("en-IN")}
                </button>
              ))}
            </div>

            <div className={styles.demoWarning}>
              <LockKeyhole size={16} />
              Minimum ₹10 and maximum ₹50,000 per top-up.
            </div>

            <button
              type="button"
              className={styles.confirmButton}
              onClick={startWalletTopUp}
              disabled={topUpBusy}
            >
              {topUpBusy ? (
                <>
                  <RefreshCw size={17} />
                  Processing...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Continue to Payment
                </>
              )}
            </button>

            <p className={styles.modalFootnote}>
              <LockKeyhole size={13} />
              Secure payment powered by Razorpay.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
