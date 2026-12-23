"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CarFront,
  Plus,
  ClipboardList,
  Navigation,
  History,
  Wallet,
  FileText,
  UserRound,
  Headphones,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import styles from "./layout.module.css";

const menuItems = [
  { label: "Dashboard", href: "/rider", icon: LayoutDashboard },
  { label: "My Vehicles", href: "/rider/vehicles", icon: CarFront },
  { label: "Post a Ride", href: "/rider/post-ride", icon: Plus },
  { label: "Ride Requests", href: "/rider/requests", icon: ClipboardList },
  { label: "Active Ride", href: "/rider/active-ride", icon: Navigation },
  { label: "Ride History", href: "/rider/history", icon: History },
  { label: "My Earnings", href: "/rider/earnings", icon: Wallet },
  { label: "My Documents", href: "/rider/documents", icon: FileText },
  { label: "My Profile", href: "/rider/profile", icon: UserRound },
  { label: "Help & Support", href: "/rider/support", icon: Headphones },
];

export default function RiderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    sessionStorage.removeItem("smartride_access_token");
    sessionStorage.removeItem("smartride_user");
    router.push("/login");
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/rider" className={styles.brand}>
          <span className={styles.brandIcon}>
            <CarFront size={22} />
          </span>
          <span>
            <strong>SmartRide</strong>
            <small>Rider Panel</small>
          </span>
        </Link>

        <p className={styles.menuLabel}>RIDER MENU</p>

        <nav className={styles.navigation}>
          {menuItems.map(({ label, href, icon: Icon }) => {
            const active =
              href === "/rider"
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                className={`${styles.navItem} ${
                  active ? styles.navActive : ""
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.safetyCard}>
          <ShieldCheck size={21} />
          <h3>Safe journeys</h3>
          <p>Your safety matters. Drive responsibly.</p>
          <Link href="/rider/support">Safety Centre →</Link>
        </div>

        <button
          className={styles.logout}
          onClick={handleLogout}
          type="button"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </aside>

      <main className={styles.pageArea}>{children}</main>
    </div>
  );
}
