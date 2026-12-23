
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Search,
  ClipboardList,
  History,
  Wallet,
  UserRound,
  Headphones,
  LogOut,
  ShieldCheck,
  MessageCircle,
  Mail,
  Phone,
  CircleHelp,
  ChevronDown,
  ChevronUp,
  X,
  Send,
  ArrowRight,
  CheckCircle2,
  CarFront,
  Menu,
} from "lucide-react";
import styles from "./page.module.css";

type FAQ = {
  question: string;
  answer: string;
  category: string;
};

const faqs: FAQ[] = [
  {
    category: "Rides",
    question: "How can I book a ride?",
    answer:
      "Open Find a Ride from the passenger menu. Enter your pickup location, drop location, travel date, passenger count and vehicle type. Review available rides and select the ride that suits your journey.",
  },
  {
    category: "Rides",
    question: "How can I cancel my booking?",
    answer:
      "Open My Bookings, select the booking you want to cancel and choose Cancel Booking. Review the cancellation policy and applicable charges before confirming.",
  },
  {
    category: "Rides",
    question: "How do I contact my rider?",
    answer:
      "Open your confirmed booking and use the available rider contact option. For your safety, communicate only through the contact options provided by SmartRide.",
  },
  {
    category: "Payments",
    question: "When will my ride payment be completed?",
    answer:
      "For online payments, the payment status is updated after the payment provider confirms the transaction. Cash payments are settled directly with the rider.",
  },
  {
    category: "Payments",
    question: "How can I add money to my wallet?",
    answer:
      "Open My Wallet, select Add Money, enter the amount and choose an available payment method such as UPI, card or net banking. Complete the payment to update your wallet balance.",
  },
  {
    category: "Payments",
    question: "How can I get a refund?",
    answer:
      "If you are eligible for a refund, the amount will be processed according to the applicable cancellation and refund policy. You can check the status in your wallet transaction history.",
  },
  {
    category: "Documents",
    question: "How can I update my vehicle documents?",
    answer:
      "Vehicle document uploads are managed from the Rider Portal under My Documents. Passenger accounts do not need to upload rider vehicle documents.",
  },
  {
    category: "Account",
    question: "How can I update my profile?",
    answer:
      "Open My Profile from the passenger menu, select Edit Profile, update the details you want to change and click Save Changes.",
  },
  {
    category: "Account",
    question: "What should I do if I cannot log in?",
    answer:
      "Check that your mobile number or email address is correct. If you use OTP login, request a new OTP. If the issue continues, contact SmartRide Support.",
  },
  {
    category: "Safety",
    question: "What should I do in an emergency?",
    answer:
      "Use the safety features available in your ride where provided. Contact local emergency services if you are in immediate danger, and inform SmartRide Support when it is safe to do so.",
  },
];

const categories = [
  "All topics",
  "Rides",
  "Payments",
  "Documents",
  "Account",
  "Safety",
];

const navItems = [
  { label: "Dashboard", href: "/passenger", icon: LayoutDashboard },
  { label: "Find a Ride", href: "/passenger/search", icon: Search },
  { label: "My Bookings", href: "/passenger/bookings", icon: ClipboardList },
  { label: "Ride History", href: "/passenger/history", icon: History },
  { label: "My Wallet", href: "/passenger/wallet", icon: Wallet },
  { label: "My Profile", href: "/passenger/profile", icon: UserRound },
  { label: "Help & Support", href: "/passenger/support", icon: Headphones },
];

export default function PassengerSupportPage() {
  const [activeCategory, setActiveCategory] = useState("All topics");
  const [search, setSearch] = useState("");
  const [openFAQ, setOpenFAQ] = useState<number | null>(0);
  const [modal, setModal] = useState<"ticket" | "callback" | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [form, setForm] = useState({
    name: "Shubham Sharma",
    email: "shubham.sharma@example.com",
    phone: "+91 98765 43210",
    subject: "",
    category: "Rides",
    message: "",
    preferredTime: "Any time",
  });

  const filteredFAQs = useMemo(() => {
    const term = search.trim().toLowerCase();

    return faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === "All topics" || faq.category === activeCategory;

      const matchesSearch =
        !term ||
        faq.question.toLowerCase().includes(term) ||
        faq.answer.toLowerCase().includes(term) ||
        faq.category.toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const openModal = (type: "ticket" | "callback") => {
    setSubmitted(false);
    setModal(type);
  };

  const closeModal = () => {
    setModal(null);
    setSubmitted(false);
  };

  const updateForm = (key: string, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("smartride_access_token");
    sessionStorage.removeItem("smartride_user");
    window.location.href = "/login";
  };

  return (
    <div className={styles.layout}>
      <aside
        className={`${styles.sidebar} ${
          mobileMenu ? styles.sidebarOpen : ""
        }`}
      >
        <Link
          href="/passenger"
          className={styles.logo}
          onClick={() => setMobileMenu(false)}
        >
          <span className={styles.logoIcon}>
            <CarFront size={22} />
          </span>
          <span>Smart<span className={styles.logoAccent}>Ride</span></span>
        </Link>

        <p className={styles.menuTitle}>PASSENGER MENU</p>

        <nav className={styles.navigation}>
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = href === "/passenger/support";

            return (
              <Link
                href={href}
                key={href}
                onClick={() => setMobileMenu(false)}
                className={`${styles.navItem} ${
                  active ? styles.active : ""
                }`}
              >
                <Icon size={18} />
                <span>{label}</span>
                {active && <i />}
              </Link>
            );
          })}
        </nav>

        <div className={styles.safetyCard}>
          <span className={styles.safetyIcon}>
            <ShieldCheck size={20} />
          </span>
          <h4>Your safety matters</h4>
          <p>
            Travel safely. Every journey matters to the SmartRide community.
          </p>
          <a href="#safety" onClick={() => setMobileMenu(false)}>
            Safety Centre →
          </a>
        </div>

        <button
          type="button"
          className={styles.logout}
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      {mobileMenu && (
        <button
          type="button"
          className={styles.overlay}
          onClick={() => setMobileMenu(false)}
          aria-label="Close passenger menu"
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

          <div className={styles.breadcrumb}>
            <strong>PASSENGER PORTAL</strong>
            <span>›</span>
            <span>Dashboard / Help &amp; Support</span>
          </div>

          <div className={styles.account}>
            <span>S</span>
            <div>
              <b>Passenger</b>
              <small>My account</small>
            </div>
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>WE ARE HERE TO HELP</span>
              <h1>How can we help you today?</h1>
              <p>
                Find answers, get support and let us help make every SmartRide
                journey better.
              </p>
            </div>
            <div className={styles.heroIcon}>
              <Headphones size={30} />
            </div>
          </section>

          <section className={styles.contactGrid}>
            <article className={styles.contactCard}>
              <span className={styles.contactIcon}>
                <MessageCircle size={19} />
              </span>
              <div>
                <h3>Raise a support ticket</h3>
                <p>Tell us about your issue. Our support team can help.</p>
                <button type="button" onClick={() => openModal("ticket")}>
                  Create a ticket <ArrowRight size={13} />
                </button>
              </div>
            </article>

            <article className={styles.contactCard}>
              <span className={`${styles.contactIcon} ${styles.greenIcon}`}>
                <Mail size={19} />
              </span>
              <div>
                <h3>Email support</h3>
                <p>Send your query to our support team.</p>
                <a href="mailto:support@smartride.example">
                  support@smartride.example
                </a>
              </div>
            </article>

            <article className={styles.contactCard}>
              <span className={`${styles.contactIcon} ${styles.purpleIcon}`}>
                <Phone size={19} />
              </span>
              <div>
                <h3>Request a callback</h3>
                <p>Need to speak with someone? Request a callback.</p>
                <button type="button" onClick={() => openModal("callback")}>
                  Request callback <ArrowRight size={13} />
                </button>
              </div>
            </article>
          </section>

          <section className={styles.faqSection}>
            <div className={styles.faqHeader}>
              <div>
                <span className={styles.eyebrow}>HELP CENTRE</span>
                <h2>Frequently asked questions</h2>
                <p>Quick answers to common rider and passenger questions.</p>
              </div>
              <span className={styles.helpIcon}>
                <CircleHelp size={20} />
              </span>
            </div>

            <div className={styles.searchBox}>
              <Search size={16} />
              <input
                type="search"
                placeholder="Search for answers..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setOpenFAQ(null);
                }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className={styles.categoryList}>
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  onClick={() => {
                    setActiveCategory(category);
                    setOpenFAQ(null);
                  }}
                  className={
                    activeCategory === category
                      ? styles.selectedCategory
                      : ""
                  }
                >
                  {category}
                </button>
              ))}
            </div>

            <div className={styles.faqList}>
              {filteredFAQs.length ? (
                filteredFAQs.map((faq) => {
                  const originalIndex = faqs.indexOf(faq);
                  const isOpen = openFAQ === originalIndex;

                  return (
                    <article className={styles.faqItem} key={faq.question}>
                      <button
                        type="button"
                        className={styles.question}
                        onClick={() =>
                          setOpenFAQ(isOpen ? null : originalIndex)
                        }
                        aria-expanded={isOpen}
                      >
                        <span>{faq.question}</span>
                        {isOpen ? (
                          <ChevronUp size={17} />
                        ) : (
                          <ChevronDown size={17} />
                        )}
                      </button>
                      {isOpen && (
                        <p className={styles.answer}>{faq.answer}</p>
                      )}
                    </article>
                  );
                })
              ) : (
                <div className={styles.emptyState}>
                  <CircleHelp size={25} />
                  <h3>No matching questions found</h3>
                  <p>Try another search term or choose a different topic.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setActiveCategory("All topics");
                      setOpenFAQ(0);
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className={styles.emergencyCard} id="safety">
            <span>
              <ShieldCheck size={19} />
            </span>
            <div>
              <h3>Your safety comes first</h3>
              <p>
                If you face an immediate emergency, contact local emergency
                services. Use the SmartRide safety features when available.
              </p>
              <a href="tel:112">View emergency help →</a>
            </div>
          </section>

          <section className={styles.statusCard}>
            <span>
              <CheckCircle2 size={16} />
            </span>
            <div>
              <h3>Support availability</h3>
              <p>
                Support hours and response times will be announced when the
                SmartRide support service goes live.
              </p>
            </div>
          </section>

          <footer className={styles.footer}>
            <span>© 2026 SmartRide. All rights reserved.</span>
            <span>✦ Safe journeys</span>
          </footer>
        </div>
      </div>

      {modal && (
        <div className={styles.modalBackdrop} onClick={closeModal}>
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className={styles.closeButton}
              onClick={closeModal}
              aria-label="Close"
            >
              <X size={19} />
            </button>

            {!submitted ? (
              <>
                <div className={styles.modalIcon}>
                  {modal === "ticket" ? (
                    <MessageCircle size={22} />
                  ) : (
                    <Phone size={22} />
                  )}
                </div>

                <h2>
                  {modal === "ticket"
                    ? "Create a support ticket"
                    : "Request a callback"}
                </h2>

                <p className={styles.modalSubtitle}>
                  {modal === "ticket"
                    ? "Share your issue and our support team will be able to assist."
                    : "Enter your contact details and preferred callback time."}
                </p>

                <form onSubmit={handleSubmit} className={styles.modalForm}>
                  <label>
                    Full name
                    <input
                      required
                      value={form.name}
                      onChange={(e) => updateForm("name", e.target.value)}
                    />
                  </label>

                  <label>
                    Email address
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => updateForm("email", e.target.value)}
                    />
                  </label>

                  <label>
                    Mobile number
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => updateForm("phone", e.target.value)}
                    />
                  </label>

                  {modal === "ticket" ? (
                    <>
                      <label>
                        Issue category
                        <select
                          value={form.category}
                          onChange={(e) =>
                            updateForm("category", e.target.value)
                          }
                        >
                          {categories.slice(1).map((category) => (
                            <option key={category}>{category}</option>
                          ))}
                          <option>Other</option>
                        </select>
                      </label>

                      <label>
                        Subject
                        <input
                          required
                          value={form.subject}
                          onChange={(e) =>
                            updateForm("subject", e.target.value)
                          }
                          placeholder="Briefly describe your issue"
                        />
                      </label>

                      <label>
                        Describe your issue
                        <textarea
                          required
                          rows={4}
                          value={form.message}
                          onChange={(e) =>
                            updateForm("message", e.target.value)
                          }
                          placeholder="Tell us what happened..."
                        />
                      </label>
                    </>
                  ) : (
                    <label>
                      Preferred callback time
                      <select
                        value={form.preferredTime}
                        onChange={(e) =>
                          updateForm("preferredTime", e.target.value)
                        }
                      >
                        <option>Any time</option>
                        <option>9 AM - 12 PM</option>
                        <option>12 PM - 3 PM</option>
                        <option>3 PM - 6 PM</option>
                        <option>6 PM - 9 PM</option>
                      </select>
                    </label>
                  )}

                  <button className={styles.submitButton} type="submit">
                    <Send size={15} />
                    {modal === "ticket"
                      ? "Submit ticket"
                      : "Request callback"}
                  </button>
                </form>
              </>
            ) : (
              <div className={styles.submittedState}>
                <span>
                  <CheckCircle2 size={34} />
                </span>
                <h2>
                  {modal === "ticket"
                    ? "Ticket details received"
                    : "Callback request received"}
                </h2>
                <p>
                  Your information has been captured in this demo interface.
                  Backend submission and confirmation will be connected later.
                </p>
                <button
                  type="button"
                  className={styles.submitButton}
                  onClick={closeModal}
                >
                  Done
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
