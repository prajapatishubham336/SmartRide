
"use client";

import { useState } from "react";
import { apiRequest } from "../_components/api";
import styles from "./page.module.css";

const faqs = [
  {
    category: "Rides",
    question: "How can I post a ride?",
    answer:
      "Open Post a Ride from the rider menu. Enter your origin, destination, travel date, departure time and vehicle details. Review your information and publish your ride.",
  },
  {
    category: "Rides",
    question: "How can I manage ride requests?",
    answer:
      "Open Ride Requests from the rider menu. Review passenger details and their requested pickup and drop locations. You can accept or reject available requests.",
  },
  {
    category: "Rides",
    question: "How can I start or complete a ride?",
    answer:
      "Open Active Ride from the rider menu to manage your active journey. Use the available ride controls to update its status.",
  },
  {
    category: "Payments",
    question: "When will my ride payment be completed?",
    answer:
      "Payment processing depends on the selected payment method and the booking payment status. You can check available payment information in your rider earnings section.",
  },
  {
    category: "Payments",
    question: "How can I check my earnings?",
    answer:
      "Open My Earnings from the rider menu to view your available earnings information and transaction details.",
  },
  {
    category: "Payments",
    question: "How can I get help with a payment?",
    answer:
      "Create a support request using the Payment category. Include your booking or payment reference and explain the issue.",
  },
  {
    category: "Documents",
    question: "How can I update my vehicle documents?",
    answer:
      "Open My Documents from the rider menu to view your document information and available document management options.",
  },
  {
    category: "Documents",
    question: "How can I check my document verification status?",
    answer:
      "Visit My Documents to review the verification status displayed for your submitted documents.",
  },
  {
    category: "Account",
    question: "How can I update my profile?",
    answer:
      "Open My Profile from the rider menu. Select Edit Profile, update your available personal details and save your changes.",
  },
  {
    category: "Account",
    question: "What should I do if I cannot log in?",
    answer:
      "Check your registered mobile number and login details. If you continue experiencing login issues, submit a support request under the Account category.",
  },
  {
    category: "Safety",
    question: "What should I do in an emergency?",
    answer:
      "For an immediate emergency, contact local emergency services. Do not wait for a SmartRide support response in an urgent situation.",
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

export default function RiderSupportPage() {
  const [form, setForm] = useState({
    subject: "",
    category: "general",
    message: "",
  });

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All topics");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [submitting, setSubmitting] = useState(false);

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory =
      activeCategory === "All topics" ||
      faq.category === activeCategory;

    const matchesSearch =
      faq.question.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSuccess("");
    setError("");
    setSubmitting(true);

    try {
      await apiRequest("/api/v1/support/tickets", {
        method: "POST",
        body: JSON.stringify(form),
      });

      setSuccess("Support request submitted successfully.");

      setForm({
        subject: "",
        category: "general",
        message: "",
      });
    } catch (err: any) {
      setError(
        `Support request could not be submitted: ${err.message}`
      );
    } finally {
      setSubmitting(false);
    }
  }

  function scrollToTicket() {
    document.getElementById("support-ticket")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div className={styles.page}>

      {/* Help Banner */}

      <section className={styles.banner}>
        <div>
          <span className={styles.eyebrow}>
            WE ARE HERE TO HELP
          </span>

          <h1>How can we help you today?</h1>

          <p>
            Find answers, get support and let us help make
            every SmartRide journey better.
          </p>
        </div>

        <div className={styles.bannerIcon}>
          <svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.7"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 13v-2a8 8 0 0 1 16 0v2" />
            <path d="M4 13H3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h3v-7H4Z" />
            <path d="M20 13h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3v-7h2Z" />
          </svg>
        </div>
      </section>

      {/* Support Options */}

      <section className={styles.supportOptions}>

        <article className={styles.optionCard}>
          <div className={styles.optionTop}>
            <div className={styles.optionIcon}>
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.7"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
              </svg>
            </div>
          </div>

          <h3>Raise a support ticket</h3>

          <p>
            Tell us about your issue. Our support team can help.
          </p>

          <button
            type="button"
            className={styles.textLink}
            onClick={scrollToTicket}
          >
            Create a ticket →
          </button>
        </article>

        <article className={styles.optionCard}>
          <div className={styles.optionTop}>
            <div className={`${styles.optionIcon} ${styles.greenIcon}`}>
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.7"
                strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
            </div>
          </div>

          <h3>Email support</h3>

          <p>
            Send your query to our support team.
          </p>

          <a
            className={styles.textLink}
            href="mailto:support@smartride.example"
          >
            support@smartride.example
          </a>
        </article>

        <article className={styles.optionCard}>
          <div className={styles.optionTop}>
            <div className={`${styles.optionIcon} ${styles.purpleIcon}`}>
              <svg viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.7"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7l.5 2.6a2 2 0 0 1-.6 1.9l-1.3 1.3a16 16 0 0 0 4.8 4.8l1.3-1.3a2 2 0 0 1 1.9-.6l2.6.5a2 2 0 0 1 1.7 2Z" />
              </svg>
            </div>
          </div>

          <h3>Ride support</h3>

          <p>
            Need help with a ride? Include your ride or booking
            reference when reporting an issue.
          </p>

          <button
            type="button"
            className={styles.textLink}
            onClick={() => {
              setForm((current) => ({
                ...current,
                category: "ride",
                subject: "Ride support request",
              }));
              scrollToTicket();
            }}
          >
            Get ride assistance →
          </button>
        </article>

      </section>

      {/* Frequently Asked Questions */}

      <section className={styles.faqCard}>

        <div className={styles.faqHeading}>
          <div>
            <span className={styles.eyebrow}>HELP CENTRE</span>
            <h2>Frequently asked questions</h2>
            <p>
              Quick answers to common rider questions.
            </p>
          </div>

          <div className={styles.faqIcon}>
            ?
          </div>
        </div>

        {/* Search */}

        <div className={styles.searchBox}>
          <svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.7"
            strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            type="search"
            placeholder="Search for answers..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setOpenFaq(null);
            }}
          />
        </div>

        {/* Categories */}

        <div className={styles.categories}>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                activeCategory === category
                  ? styles.activeCategory
                  : styles.categoryButton
              }
              onClick={() => {
                setActiveCategory(category);
                setOpenFaq(null);
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {/* FAQ List */}

        <div className={styles.faqList}>
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq) => {
              const index = faqs.indexOf(faq);
              const isOpen = openFaq === index;

              return (
                <article
                  className={styles.faqItem}
                  key={faq.question}
                >
                  <button
                    type="button"
                    className={styles.faqQuestion}
                    onClick={() =>
                      setOpenFaq(isOpen ? null : index)
                    }
                    aria-expanded={isOpen}
                  >
                    <span>{faq.question}</span>

                    <svg
                      className={isOpen ? styles.rotated : ""}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {isOpen && (
                    <p className={styles.faqAnswer}>
                      {faq.answer}
                    </p>
                  )}
                </article>
              );
            })
          ) : (
            <div className={styles.empty}>
              No matching questions found.
            </div>
          )}
        </div>

      </section>

      {/* Support Request Form */}

      <section
        className={styles.ticketCard}
        id="support-ticket"
      >
        <div className={styles.sectionHeading}>
          <span className={styles.eyebrow}>CONTACT SUPPORT</span>
          <h2>Create a support request</h2>
          <p>
            Describe your issue and our support team can assist you.
          </p>
        </div>

        <form
          className={styles.formGrid}
          onSubmit={handleSubmit}
        >
          <div className={styles.field}>
            <label htmlFor="category">Category</label>

            <select
              id="category"
              value={form.category}
              onChange={(event) =>
                setForm({
                  ...form,
                  category: event.target.value,
                })
              }
            >
              <option value="general">General</option>
              <option value="ride">Ride issue</option>
              <option value="payment">Payment</option>
              <option value="account">Account</option>
              <option value="safety">Safety</option>
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="subject">Subject</label>

            <input
              id="subject"
              value={form.subject}
              onChange={(event) =>
                setForm({
                  ...form,
                  subject: event.target.value,
                })
              }
              placeholder="Enter your subject"
              required
            />
          </div>

          <div className={`${styles.field} ${styles.full}`}>
            <label htmlFor="message">Message</label>

            <textarea
              id="message"
              value={form.message}
              onChange={(event) =>
                setForm({
                  ...form,
                  message: event.target.value,
                })
              }
              placeholder="Describe your issue..."
              required
            />
          </div>

          <div className={styles.full}>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit request"}
            </button>
          </div>
        </form>

        {error && (
          <div className={`${styles.notice} ${styles.error}`}>
            {error}
          </div>
        )}

        {success && (
          <div className={`${styles.notice} ${styles.success}`}>
            {success}
          </div>
        )}
      </section>

      {/* Safety Centre */}

      <section className={styles.safetyCard}>
        <div className={styles.safetyIcon}>
          <svg viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.7"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>

        <div>
          <h3>Your safety comes first</h3>

          <p>
            If you face an immediate emergency, contact local
            emergency services. Do not wait for a support response.
          </p>

          <a href="/rider/support#support-ticket">
            Contact support →
          </a>
        </div>
      </section>

      {/* Support Availability */}

      <section className={styles.availability}>
        <h3>Support availability</h3>

        <p>
          Support hours and response times will be announced
          when the SmartRide support service goes live.
        </p>
      </section>

      <footer className={styles.footer}>
        © 2026 SmartRide. All rights reserved. ✦ Safe journeys
      </footer>

    </div>
  );
}
