
"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../_components/api";
import styles from "./page.module.css";

type ProfileForm = {
  full_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  pin_code: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
};

const initialForm: ProfileForm = {
  full_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "",
  address: "",
  city: "",
  state: "",
  pin_code: "",
  emergency_contact_name: "",
  emergency_contact_phone: "",
};

export default function RiderProfilePage() {
  const [form, setForm] = useState<ProfileForm>(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    apiRequest("/api/v1/auth/me")
      .then((user: any) => {
        if (!mounted) return;

        setForm({
          full_name: user.full_name || user.name || "",
          email: user.email || "",
          phone: user.phone || user.mobile_number || "",
          date_of_birth: user.date_of_birth || "",
          gender: user.gender || "",
          address: user.address || "",
          city: user.city || "",
          state: user.state || "",
          pin_code: user.pin_code || "",
          emergency_contact_name:
            user.emergency_contact_name || "",
          emergency_contact_phone:
            user.emergency_contact_phone || "",
        });
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessage("");
    setError("");
    setSaving(true);

    try {
      await apiRequest("/api/v1/users/me", {
        method: "PATCH",
        body: JSON.stringify(form),
      });

      setMessage("Profile updated successfully.");
    } catch (err: any) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  const initials = form.full_name
    ? form.full_name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "R";

  return (
    <div className={styles.page}>
      <header className={styles.banner}>
        <div>
          <p className={styles.eyebrow}>MY ACCOUNT</p>

          <h1>Your profile, your journey.</h1>

          <p>
            Manage your personal details, emergency contact
            and travel information.
          </p>
        </div>

        <div className={styles.bannerIcon}>
          <svg viewBox="0 0 24 24" fill="none">
            <circle
              cx="12"
              cy="8"
              r="4"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M4 21v-2a8 8 0 0 1 16 0v2"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </header>

      <section className={styles.card}>
        <div className={styles.profileSummary}>
          <div className={styles.avatar}>{initials}</div>

          <div className={styles.profileDetails}>
            <h2>{form.full_name || "Rider"}</h2>

            <p>
              SmartRide Rider · Member account
            </p>

            <span className={styles.activeBadge}>
              <span /> Account active
            </span>
          </div>

          <a
            href="#personal-information"
            className={styles.editButton}
          >
            <span>✎</span> Edit Profile
          </a>
        </div>
      </section>

      <form onSubmit={handleSubmit}>
        <section
          className={styles.card}
          id="personal-information"
        >
          <div className={styles.sectionHeading}>
            <div className={styles.sectionIcon}>♙</div>

            <div>
              <h2>Personal information</h2>
              <p>Your basic account details</p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label htmlFor="full_name">Full name</label>
              <input
                id="full_name"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Enter your full name"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="phone">Mobile number</label>
              <input
                id="phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter mobile number"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="date_of_birth">
                Date of birth
              </label>
              <input
                id="date_of_birth"
                name="date_of_birth"
                type="date"
                value={form.date_of_birth}
                onChange={handleChange}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">
                  Prefer not to say
                </option>
              </select>
            </div>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.sectionHeading}>
            <div className={styles.sectionIcon}>⌖</div>

            <div>
              <h2>Address details</h2>
              <p>Your current residential address</p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={`${styles.field} ${styles.full}`}>
              <label htmlFor="address">Address / Area</label>
              <input
                id="address"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter your address or area"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="city">City</label>
              <input
                id="city"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="Enter city"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="state">State</label>
              <input
                id="state"
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="Enter state"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="pin_code">PIN code</label>
              <input
                id="pin_code"
                name="pin_code"
                value={form.pin_code}
                onChange={handleChange}
                placeholder="Enter PIN code"
                maxLength={6}
                inputMode="numeric"
              />
            </div>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.sectionHeading}>
            <div className={styles.sectionIcon}>♧</div>

            <div>
              <h2>Emergency contact</h2>
              <p>
                Person to contact in case of an emergency
              </p>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label htmlFor="emergency_contact_name">
                Contact person name
              </label>

              <input
                id="emergency_contact_name"
                name="emergency_contact_name"
                value={form.emergency_contact_name}
                onChange={handleChange}
                placeholder="Enter contact person name"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="emergency_contact_phone">
                Emergency mobile number
              </label>

              <input
                id="emergency_contact_phone"
                name="emergency_contact_phone"
                value={form.emergency_contact_phone}
                onChange={handleChange}
                placeholder="Enter emergency mobile number"
              />
            </div>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.sectionHeading}>
            <div className={styles.sectionIcon}>♧</div>

            <div>
              <h2>Account security</h2>
              <p>
                Keep your account information accurate and secure.
              </p>
            </div>
          </div>

          <p className={styles.securityText}>
            Your account details should be accurate. For help
            changing verified information, contact our support team.
          </p>

          <a
            href="/rider/support"
            className={styles.supportLink}
          >
            Contact Support →
          </a>
        </section>

        <section className={styles.card}>
          <button
            type="submit"
            className={styles.button}
            disabled={saving || loading}
          >
            {saving ? "Saving..." : "Save changes"}
          </button>

          {error && (
            <div className={`${styles.notice} ${styles.error}`}>
              {error}
            </div>
          )}

          {message && (
            <div className={`${styles.notice} ${styles.success}`}>
              {message}
            </div>
          )}
        </section>
      </form>
    </div>
  );
}
