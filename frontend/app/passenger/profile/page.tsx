
"use client";

import { useState } from "react";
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
  MapPin,
  Phone,
  Pencil,
  Save,
  X,
  CheckCircle2,
  CarFront,
  Menu,
} from "lucide-react";
import styles from "./page.module.css";

const navItems = [
  { label: "Dashboard", href: "/passenger", icon: LayoutDashboard },
  { label: "Find a Ride", href: "/passenger/search", icon: Search },
  { label: "My Bookings", href: "/passenger/bookings", icon: ClipboardList },
  { label: "Ride History", href: "/passenger/history", icon: History },
  { label: "My Wallet", href: "/passenger/wallet", icon: Wallet },
  { label: "My Profile", href: "/passenger/profile", icon: UserRound },
  { label: "Help & Support", href: "/passenger/support", icon: Headphones },
];

export default function PassengerProfilePage() {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [form, setForm] = useState({
    name: "Shubham Sharma",
    email: "shubham.sharma@example.com",
    mobile: "+91 98765 43210",
    dob: "1998-06-15",
    gender: "Male",
    address: "Virar West",
    city: "Virar",
    state: "Maharashtra",
    pin: "401303",
    emergencyName: "Rahul Sharma",
    emergencyMobile: "+91 98765 12345",
  });

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    setEditing(false);
    setSaved(true);
  };

  const handleCancel = () => {
    setEditing(false);
    setSaved(false);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("smartride_access_token");
    sessionStorage.removeItem("smartride_user");
    window.location.href = "/login";
  };

  const field = (
    label: string,
    key: keyof typeof form,
    type = "text"
  ) => (
    <label className={styles.field} key={key}>
      <span>{label}</span>
      <input
        type={type}
        value={form[key]}
        disabled={!editing}
        onChange={(e) => update(key, e.target.value)}
      />
    </label>
  );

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
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = href === "/passenger/profile";

            return (
              <Link
                href={href}
                key={href}
                onClick={() => setMobileMenu(false)}
                className={`${styles.navLink} ${
                  active ? styles.navActive : ""
                }`}
              >
                <Icon size={18} />
                <span>{label}</span>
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
          <Link
            href="/passenger/support"
            onClick={() => setMobileMenu(false)}
          >
            Safety Centre →
          </Link>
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

          <div className={styles.breadcrumb}>
            <strong>PASSENGER PORTAL</strong>
            <span>›</span>
            <span>Dashboard / My Profile</span>
          </div>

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
              <span className={styles.eyebrow}>MY ACCOUNT</span>
              <h1>Your profile, your journey.</h1>
              <p>
                Manage your personal details, emergency contact and travel
                information.
              </p>
            </div>

            <div className={styles.heroIcon}>
              <UserRound size={29} />
            </div>
          </section>

          {saved && (
            <div className={styles.successMessage}>
              <CheckCircle2 size={17} />
              Profile changes saved successfully.
            </div>
          )}

          <section className={styles.profileCard}>
            <div className={styles.avatar}>
              {form.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part.charAt(0).toUpperCase())
                .join("")}
            </div>

            <div className={styles.profileInfo}>
              <h2>{form.name}</h2>
              <p>SmartRide Passenger · Member since November 2026</p>
              <span className={styles.activeStatus}>
                <CheckCircle2 size={13} />
                Account active
              </span>
            </div>

            {!editing ? (
              <button
                type="button"
                className={styles.primaryButton}
                onClick={() => {
                  setSaved(false);
                  setEditing(true);
                }}
              >
                <Pencil size={14} />
                Edit Profile
              </button>
            ) : (
              <div className={styles.actionButtons}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={handleCancel}
                >
                  <X size={14} />
                  Cancel
                </button>

                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={handleSave}
                >
                  <Save size={14} />
                  Save Changes
                </button>
              </div>
            )}
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>
                <UserRound size={18} />
              </span>
              <div>
                <h3>Personal information</h3>
                <p>Your basic account details</p>
              </div>
            </div>

            <div className={styles.formGrid}>
              {field("Full name", "name")}
              {field("Email address", "email", "email")}
              {field("Mobile number", "mobile", "tel")}
              {field("Date of birth", "dob", "date")}

              <label className={styles.field}>
                <span>Gender</span>
                <select
                  value={form.gender}
                  disabled={!editing}
                  onChange={(e) => update("gender", e.target.value)}
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                  <option>Prefer not to say</option>
                </select>
              </label>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>
                <MapPin size={18} />
              </span>
              <div>
                <h3>Address details</h3>
                <p>Your current residential address</p>
              </div>
            </div>

            <div className={styles.formGrid}>
              {field("Address / Area", "address")}
              {field("City", "city")}
              {field("State", "state")}
              {field("PIN code", "pin")}
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>
                <Phone size={18} />
              </span>
              <div>
                <h3>Emergency contact</h3>
                <p>Person to contact in case of an emergency</p>
              </div>
            </div>

            <div className={styles.formGrid}>
              {field("Contact person name", "emergencyName")}
              {field("Emergency mobile number", "emergencyMobile", "tel")}
            </div>
          </section>

          <section className={styles.securityCard}>
            <span className={styles.securityIcon}>
              <ShieldCheck size={19} />
            </span>
            <div>
              <h3>Account security</h3>
              <p>
                Your account details should be accurate. For help changing
                verified information, contact our support team.
              </p>
              <Link href="/passenger/support">
                Contact Support →
              </Link>
            </div>
          </section>

          <footer className={styles.footer}>
            <span>© 2026 SmartRide. All rights reserved.</span>
            <span>✦ Safe journeys</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
